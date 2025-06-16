import {ChangeDetectionStrategy, Component, computed, effect, inject, signal} from '@angular/core';
import {FormsModule} from "@angular/forms";
import {RegionStoreService} from "../../../domain/services/region-store.service";
import {ShiftStateService} from "../../../domain/services/shift-state.service";
import Swal from "sweetalert2";
import {MatDialog} from "@angular/material/dialog";
import {EditShiftDialogComponent} from "../../components/edit-shift-dialog/edit-shift-dialog.component";
import {ShiftTemplateConfigComponent} from "../../components/shift-template-config/shift-template-config.component";

interface ShiftsByDay {
    date: string;
    dayName: string;
    shifts: any[];
    totalShifts: number;
    availableSlots: number;
    fullyBooked: number;
}

@Component({
    selector: 'app-shift-by-zone',
    imports: [FormsModule],
    templateUrl: './shift-by-zone.component.html',
    standalone: true,
    styleUrl: './shift-by-zone.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShiftByZoneComponent {
    private readonly regionStore = inject(RegionStoreService);
    private shiftService = inject(ShiftStateService);
    private dialog = inject(MatDialog);

    // Signals for reactive state management
    startDate = signal<string>('2025-06-02');
    endDate = signal<string>('2025-06-08');
    zoneId = signal<string>('');
    shifts = signal<any[]>([]);

    // Computed properties
    dateRangeError = computed(() => {
        const start = new Date(this.startDate());
        const end = new Date(this.endDate());
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 7;
    });

    filteredShifts = computed(() => {
        if (this.dateRangeError()) return [];

        return this.shifts().filter(shift => {
            const shiftDate = new Date(shift.date);
            const start = new Date(this.startDate());
            const end = new Date(this.endDate());
            return shiftDate >= start && shiftDate <= end;
        });
    });

    // NEW: Group shifts by day
    shiftsByDay = computed((): ShiftsByDay[] => {
        const shifts = this.filteredShifts();
        const groupedByDate = new Map<string, any[]>();

        // Group shifts by date
        shifts.forEach(shift => {
            const dateKey = shift.date;
            if (!groupedByDate.has(dateKey)) {
                groupedByDate.set(dateKey, []);
            }
            groupedByDate.get(dateKey)!.push(shift);
        });

        // Convert to array and sort by date
        const result: ShiftsByDay[] = Array.from(groupedByDate.entries())
            .map(([date, dayShifts]) => {
                const totalShifts = dayShifts.length;
                const availableSlots = dayShifts.reduce((sum, shift) =>
                    sum + (shift.maxCouriers - shift.assignedCount), 0);
                const fullyBooked = dayShifts.filter(shift =>
                    shift.assignedCount >= shift.maxCouriers).length;

                return {
                    date,
                    dayName: this.formatDayName(date),
                    shifts: dayShifts,
                    totalShifts,
                    availableSlots,
                    fullyBooked
                };
            })
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        return result;
    });

    totalAvailableSlots = computed(() => {
        return this.filteredShifts().reduce((total, shift) => {
            return total + (shift.maxCouriers - shift.assignedCount);
        }, 0);
    });

    constructor() {
        const selectedRegion = this.regionStore.getSelectedRegion();
        if (selectedRegion) {
            this.zoneId.set(selectedRegion().id);
        }

        // Trigger loading after zoneId is set
        effect(() => {
            const zone = this.zoneId();
            const weekStart = this.startDate();
            if (!zone) return;

            this.shiftService.getWeeklyShifts(zone, weekStart).subscribe({
                next: data => {
                    console.log("this is the data ", data);
                    const flatShifts = data.flatMap(day =>
                        day.shifts.map(shift => ({
                            ...shift,
                            date: day.date,
                            day: day.day,
                            zoneId: zone
                        }))
                    );
                    console.log("Flattened shifts: ", flatShifts);
                    this.shifts.set(flatShifts);
                },
                error: err => console.error('Failed to load shifts', err)
            });
        });
    }

    maxEndDate = computed(() => {
        const start = new Date(this.startDate());
        start.setDate(start.getDate() + 7);
        return start.toISOString().split('T')[0];
    });

    onDateChange() {
        console.log('Date changed:', {
            startDate: this.startDate(),
            endDate: this.endDate(),
            filteredShifts: this.filteredShifts().length,
            dateRangeError: this.dateRangeError()
        });
    }

    trackByShiftId(index: number, shift: any): string {
        return shift.shiftId;
    }

    trackByDate(index: number, dayGroup: ShiftsByDay): string {
        return dayGroup.date;
    }

    formatDate(dateStr: string): string {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    }

    formatDayName(dateStr: string): string {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            weekday: 'long'
        });
    }

    formatFullDate(dateStr: string): string {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatShiftType(shiftType: string): string {
        return shiftType.replace(/_/g, ' ').toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    formatDuration(duration: string): string {
        const match = duration.match(/PT(\d+H)?(\d+M)?/);
        if (!match) return duration;

        const hours = match[1] ? match[1].replace('H', 'h ') : '';
        const minutes = match[2] ? match[2].replace('M', 'm') : '';
        return `${hours}${minutes}`.trim();
    }

    getShiftIcon(shiftType: string): string {
        const icons: Record<string, string> = {
            'MORNING': '🌅',
            'PEAK_LUNCH': '🍽️',
            'AFTERNOON': '☀️',
            'PEAK_DINNER': '🌆',
            'NIGHT': '🌙',
            'DAY_OFF': '🏖️'
        };
        return icons[shiftType] || '⏰';
    }

    getShiftStatus(shift: any): string {
        if (shift.assignedCount === 0) return 'Available';
        if (shift.assignedCount >= shift.maxCouriers) return 'Full';
        return 'Partially Filled';
    }

    assignCourier(shift: any) {
        if (shift.assignedCount < shift.maxCouriers) {
            shift.assignedCount++;
            console.log(`Assigned courier to shift ${shift.shiftId}`);
            const updatedShifts = [...this.shifts()];
            this.shifts.set(updatedShifts);
        }
    }

    deleteSelectedShifts() {
        const zoneId = this.zoneId();
        const weekStartStr = this.startDate();
        const weekStartDate = new Date(weekStartStr);

        if (!zoneId || !weekStartStr) {
            Swal.fire('Error', 'Missing zone or start date', 'error');
            return;
        }

        Swal.fire({
            title: 'Are you sure?',
            text: `This will delete all shifts starting from ${weekStartStr} in this zone.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e3342f',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete them!',
            cancelButtonText: 'Cancel'
        }).then(result => {
            if (result.isConfirmed) {
                this.shiftService.deleteWeeklyShifts(zoneId, weekStartDate).subscribe({
                    next: (response) => {
                        Swal.fire('Deleted!', response, 'success');

                        // ⚡ Remove shifts locally for that week
                        const start = new Date(weekStartStr);
                        const end = new Date(weekStartStr);
                        end.setDate(start.getDate() + 6); // Full week

                        const remainingShifts = this.shifts().filter(shift => {
                            const shiftDate = new Date(shift.date);
                            return shiftDate < start || shiftDate > end;
                        });

                        this.shifts.set(remainingShifts);
                    },
                    error: (err) => {
                        console.error('Delete failed', err);
                        Swal.fire('Error', 'Failed to delete shifts.', 'error');
                    }
                });
            }
        });
    }

    editShift(shift: any) {
        const dialogRef = this.dialog.open(EditShiftDialogComponent, {
            width: '400px',
            data: { ...shift } // Pass a copy to avoid mutating until submit
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                const updatedShifts = this.shifts().map(s =>
                    s.shiftId === result.shiftId ? { ...s, ...result } : s
                );
                this.shifts.set(updatedShifts);
                Swal.fire('Updated!', 'Shift updated successfully.', 'success');
            }
        });
    }

    openConfigModal() {
        this.dialog.open(ShiftTemplateConfigComponent, {
            width: '600px',

        });

    }
}
