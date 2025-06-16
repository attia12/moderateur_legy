import {Component, Inject} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule} from "@angular/forms";
import {MatFormField, MatLabel} from "@angular/material/form-field";
import {MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle} from "@angular/material/dialog";
import {MatButton} from "@angular/material/button";
import {MatInput} from "@angular/material/input";

@Component({
    selector: 'app-region-dialog',
    imports: [
        ReactiveFormsModule,
        MatLabel,
        MatDialogTitle,
        MatFormField,
        MatButton,
        MatInput
    ],
    templateUrl: './region-dialog.component.html',
    standalone: true,
    styleUrl: './region-dialog.component.scss'
})
export class RegionDialogComponent {
    form: FormGroup;

    constructor(
        public dialogRef: MatDialogRef<RegionDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { polygon?: google.maps.Polygon, zoneName?: string, color?: string },
        private fb: FormBuilder
    ) {
        this.form = this.fb.group({
            zoneName: [data?.zoneName ?? ''],
            color: [data?.color ?? '#5CAC0E']
        });
    }

    save() {
        if (this.form.valid) {
            this.dialogRef.close({
                ...this.form.value,
                status: 'active'
            });
        }
    }

}
