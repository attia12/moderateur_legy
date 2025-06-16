import {ChangeDetectionStrategy, Component, computed, Inject, signal} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {MatIcon} from "@angular/material/icon";
import {MatButton, MatIconButton} from "@angular/material/button";
import {MatSlideToggle} from "@angular/material/slide-toggle";
import {MatFormField, MatLabel} from "@angular/material/form-field";
import {MatInput} from "@angular/material/input";
import {NgForOf, NgIf} from "@angular/common";
import {MatOption, MatSelect} from "@angular/material/select";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {PromotionService} from "../../../domain/services/promotion.service";
export interface PromotionModalData {
    promotion?: any;
    mode: 'create' | 'edit';
}
@Component({
    selector: 'app-promotion-modal',
    imports: [
        MatIcon,
        MatButton,
        MatSlideToggle,
        MatFormField,
        MatIconButton,
        ReactiveFormsModule,
        MatInput,
        NgIf,
        MatSelect,
        MatOption,
        MatDatepickerInput,
        MatDatepickerToggle,
        MatDatepicker,
        MatLabel,
        NgForOf
    ],
    templateUrl: './promotion-modal.component.html',
    standalone: true,
    styleUrl: './promotion-modal.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PromotionModalComponent {
    promotionForm!: FormGroup;
    isSaving = signal(false);
    isEditMode = computed(() => this.data.mode === 'edit');

    promotionTypes = [
        { value: 'PRODUCT', label: 'Produit', icon: 'inventory_2', iconColor: 'text-blue-600' },
        { value: 'MINI_MENU', label: 'Mini Menu', icon: 'restaurant_menu', iconColor: 'text-orange-600' },
        { value: 'DISCOUNT', label: 'Remise', icon: 'percent', iconColor: 'text-green-600' },
        { value: 'FREE_DELIVERY', label: 'Livraison Gratuite', icon: 'local_shipping', iconColor: 'text-purple-600' },
        { value: 'PROMO_CODE', label: 'Code Promo', icon: 'confirmation_number', iconColor: 'text-pink-600' },
        { value: 'HAPPY_HOUR', label: 'Happy Hour', icon: 'schedule', iconColor: 'text-yellow-600' }
    ];

    constructor(
        private dialogRef: MatDialogRef<PromotionModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: PromotionModalData,
        private fb: FormBuilder,
        private promotionService: PromotionService
    ) {
        this.initForm();
    }

    ngOnInit(): void {
        if (this.isEditMode() && this.data.promotion) {
            this.populateForm(this.data.promotion);
        }
    }

    private initForm(): void {
        this.promotionForm = this.fb.group({
            title: ['', [Validators.required]],
            description: ['', [Validators.required]],
            type: ['', [Validators.required]],
            discountValue: [0, [Validators.required, Validators.min(0)]],
            startDate: [new Date(), [Validators.required]],
            endDate: ['', [Validators.required]],
            promoCode: [''],
            active: [true],
            capacity: [100, [Validators.required, Validators.min(1)]]
        });
    }

    private populateForm(promotion: any): void {
        this.promotionForm.patchValue({
            title: promotion.title,
            description: promotion.description,
            type: promotion.type,
            discountValue: promotion.discountValue,
            startDate: new Date(promotion.startDate),
            endDate: new Date(promotion.endDate),
            promoCode: promotion.promoCode,
            active: promotion.active,
            capacity: promotion.capacity
        });
    }

    getDiscountSuffix(): string {
        const type = this.promotionForm.get('type')?.value;
        return type === 'DISCOUNT' ? '%' : '€';
    }

    savePromotion(): void {
        if (this.promotionForm.valid) {
            this.isSaving.set(true);
            const raw = this.promotionForm.value;

            const promotionDto = {
                title: raw.title,
                description: raw.description,
                type: raw.type,
                discountValue: raw.discountValue,
                startDate: new Date(raw.startDate).toISOString(),
                endDate: new Date(raw.endDate).toISOString(),
                promoCode: raw.promoCode || null,
                applicableUserRoles: null,
                active: raw.active,
                capacity: raw.capacity
            };

            const obs$ = this.isEditMode()
                ? this.promotionService.updatePromotion(this.data.promotion.id, promotionDto)
                : this.promotionService.createPromotion(promotionDto);

            obs$.subscribe({
                next: (savedPromotion) => {
                    this.dialogRef.close({
                        success: true,
                        data: savedPromotion
                    });
                    this.isSaving.set(false);
                },
                error: (err) => {
                    console.error('Erreur lors de l\'enregistrement de la promotion:', err);
                    this.isSaving.set(false);
                    this.closeModal();
                }
            });
        }
    }

    closeModal(): void {
        this.dialogRef.close({ success: false });
    }


    trackByType(index: number, item: { value: string }): string {
        return item.value;
    }

}
