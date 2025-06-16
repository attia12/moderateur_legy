import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {FormsModule} from "@angular/forms";
import {MatDialogRef} from "@angular/material/dialog";
import {ShiftStateService} from "../../../domain/services/shift-state.service";

@Component({
    selector: 'app-shift-template-config',
    imports: [

        FormsModule,

    ],
    templateUrl: './shift-template-config.component.html',
    standalone: true,
    styleUrl: './shift-template-config.component.scss',
    changeDetection:ChangeDetectionStrategy.OnPush
})
export class ShiftTemplateConfigComponent {

    showConfigModal = signal(false);
    editingIndex = signal(-1);
    isSaving = signal(false);

    shiftTemplates = signal<any[]>([
        {
            id: '6836fb6a9b10c4036ad0331a',
            shiftType: 'MORNING',
            startTime: '06:00',
            endTime: '11:30',
            maxCouriers: 20,
            isActive: true
        },
        {
            id: '6836fb6a9b10c4036ad0331b',
            shiftType: 'PEAK_LUNCH',
            startTime: '11:30',
            endTime: '14:00',
            maxCouriers: 25,
            isActive: true
        },
        {
            id: '6836fb6a9b10c4036ad0331c',
            shiftType: 'AFTERNOON',
            startTime: '14:00',
            endTime: '18:00',
            maxCouriers: 15,
            isActive: true
        }
    ]);

    constructor(private dialogRef: MatDialogRef<ShiftTemplateConfigComponent>,
                private shiftTemplateService: ShiftStateService) {
        this.showConfigModal.set(true);
    }

    closeConfigModal() {
        this.showConfigModal.set(false);
        this.editingIndex.set(-1);
        this.dialogRef.close();
    }

    addNewTemplate() {
        const newTemplate: any = {
            shiftType: 'MORNING',
            startTime: '09:00',
            endTime: '17:00',
            maxCouriers: 10,
            isActive: true
        };

        const templates = this.shiftTemplates();
        templates.push(newTemplate);
        this.shiftTemplates.set([...templates]);
        this.editingIndex.set(templates.length - 1);
    }

    editTemplate(index: number) {
        this.editingIndex.set(index);
    }

    cancelEdit() {
        this.editingIndex.set(-1);
    }

    saveTemplate(index: number) {
        const template = this.shiftTemplates()[index];

        const request = {
            shiftType: template.shiftType,
            startTime: template.startTime,
            endTime: template.endTime,
            maxCouriers: template.maxCouriers,
            isActive: template.isActive
        };

        this.shiftTemplateService.updateShiftTemplate(template.id, request).subscribe({
            next: (updated) => {
                const updatedTemplates = [...this.shiftTemplates()];
                updatedTemplates[index] = { ...updated };
                this.shiftTemplates.set(updatedTemplates);
                this.editingIndex.set(-1);
                console.log('Template updated successfully');
            },
            error: (error) => {
                console.error('Failed to update template', error);
            }
        });
    }

    deleteTemplate(index: number) {
        if (confirm('Are you sure you want to delete this template?')) {
            const templates = this.shiftTemplates();
            templates.splice(index, 1);
            this.shiftTemplates.set([...templates]);
        }
    }

    async saveAllTemplates() {
        this.isSaving.set(true);

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Your save logic here
            console.log('All templates saved:', this.shiftTemplates());

            this.closeConfigModal();
        } catch (error) {
            console.error('Error saving templates:', error);
        } finally {
            this.isSaving.set(false);
        }
    }

    getActiveTemplatesCount(): number {
        return this.shiftTemplates().filter(t => t.isActive).length;
    }

    getShiftTypeIcon(shiftType: string): string {
        const icons = {
            'MORNING': '🌅',
            'PEAK_LUNCH': '🍽️',
            'AFTERNOON': '☀️',
            'EVENING': '🌆',
            'NIGHT': '🌙'
        };
        return icons[shiftType as keyof typeof icons] || '⏰';
    }

    formatShiftTypeName(shiftType: string): string {
        return shiftType.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    }

    formatTime(time: string): string {
        return time;
    }

    trackByTemplate(index: number, template: any): string {
        return template.id || index.toString();
    }
}
