import {Component, OnInit} from '@angular/core';

import {NgForOf} from "@angular/common";
import {MatIcon} from "@angular/material/icon";
import {MatChip, MatChipSet} from "@angular/material/chips";
import {MatButton} from "@angular/material/button";
import {ShiftStateService} from "../../../domain/services/shift-state.service";

@Component({
    selector: 'app-shifts-overview',
    imports: [
        NgForOf,
        MatIcon,
        MatChipSet,
        MatChip,
        MatButton
    ],
    templateUrl: './shifts-overview.component.html',
    standalone: true,
    styleUrl: './shifts-overview.component.scss'
})
export class ShiftsOverviewComponent implements OnInit {
    zoneName: string = '';
    weeklyShifts: any[] = [];

    // Sample data - replace with actual data from your service
    shiftsData: any[] = [
        // Your shift data array goes here
    ];

    constructor(private shiftDataTransferService: ShiftStateService) {

    }
    ngOnInit() {
        this.shiftDataTransferService.shifts$.subscribe(shifts => {
            this.shiftsData = shifts || [];
            console.log('Received shifts:', this.shiftsData);

            if (this.shiftsData.length > 0) {
                this.zoneName = this.shiftsData[0].zoneName || 'Zone';  // if zone name is present in each shift
            }

            this.loadShiftsData();
        });
    }



    private loadShiftsData() {
        const groupedShifts = new Map<string, any[]>();

        this.shiftsData.forEach(shift => {
            if (!groupedShifts.has(shift.date)) {
                groupedShifts.set(shift.date, []);
            }
            groupedShifts.get(shift.date)!.push(shift);
        });

        this.weeklyShifts = Array.from(groupedShifts.entries()).map(([date, shifts]) => {
            const dateObj = new Date(date);
            return {
                date,
                dayName: dateObj.toLocaleDateString('en-US', { weekday: 'long' }),
                dayNumber: dateObj.getDate(),
                shifts: this.sortShiftsByTime(shifts)
            };
        });

        this.weeklyShifts.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    }



    private sortShiftsByTime(shifts: any[]) {
        const order = ['MORNING', 'PEAK_LUNCH', 'AFTERNOON', 'PEAK_DINNER', 'NIGHT', 'DAY_OFF'];
        return shifts.sort((a, b) => order.indexOf(a.shiftType) - order.indexOf(b.shiftType));
    }

    getShiftClass(shiftType: string): string {
        return shiftType.toLowerCase().replace('_', '-');
    }

    getShiftIcon(shiftType: string): string {
        const icons = {
            'MORNING': 'wb_sunny',
            'PEAK_LUNCH': 'restaurant',
            'AFTERNOON': 'wb_cloudy',
            'PEAK_DINNER': 'dinner_dining',
            'NIGHT': 'bedtime',
            'DAY_OFF': 'free_breakfast'
        };
        return icons[shiftType as keyof typeof icons] || 'schedule';
    }

    getShiftDisplayName(shiftType: string): string {
        const names = {
            'MORNING': 'Morning',
            'PEAK_LUNCH': 'Peak Lunch',
            'AFTERNOON': 'Afternoon',
            'PEAK_DINNER': 'Peak Dinner',
            'NIGHT': 'Night',
            'DAY_OFF': 'Day Off'
        };
        return names[shiftType as keyof typeof names] || shiftType;
    }

    formatTime(time: string): string {
        return time.substring(0, 5);
    }

    isToday(date: string): boolean {
        const today = new Date().toISOString().split('T')[0];
        return date === today;
    }

    getWeekRange(): string {
        if (this.weeklyShifts.length === 0) return '';

        const firstDate = new Date(this.weeklyShifts[0].date);
        const lastDate = new Date(this.weeklyShifts[this.weeklyShifts.length - 1].date);

        const formatOptions: Intl.DateTimeFormatOptions = {
            month: 'short',
            day: 'numeric'
        };

        return `${firstDate.toLocaleDateString('en-US', formatOptions)} - ${lastDate.toLocaleDateString('en-US', formatOptions)}`;
    }

    editShifts() {
        // Navigate to edit page or open edit dialog
        console.log('Edit shifts');
    }

    exportShifts() {
        // Export functionality
        console.log('Export shifts');
    }

}
