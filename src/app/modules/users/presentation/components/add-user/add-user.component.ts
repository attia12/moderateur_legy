import {ChangeDetectionStrategy, Component, computed, effect, signal} from '@angular/core';
import {MatDialogRef} from "@angular/material/dialog";
import {MatFormField, MatOption, MatSelect, MatSelectTrigger} from "@angular/material/select";

import {MatButton} from "@angular/material/button";
import {MatIcon} from "@angular/material/icon";
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {RegisterFinancierRequest} from "../../../domain/models/RegisterFinancierRequest";
import {RegisterRestaurantManagerRequest} from "../../../domain/models/RegisterRestaurantManagerRequest";
import {RegisterLivreurRequest} from "../../../domain/models/RegisterLivreurRequest";
import {UserService} from "../../../domain/services/user.service";
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {catchError, of} from "rxjs";
import {TranslocoPipe} from "@jsverse/transloco";
import {NgIf, NgSwitch, NgSwitchCase} from "@angular/common";
import {MatInput} from "@angular/material/input";
interface RestaurantManagerFullRequest {
    // User data
    username: string;
    firstname: string;
    lastname: string;
    email: string;
    phoneNumber: string;
    rib: string;

    // Restaurant data
    restaurantName: string;
    restaurantAddress: string;
    restaurantPhone: string;
    restaurantEmail: string;
    cuisine: string[];
    description: string;

    // Business data
    businessLicense: string;
    taxId: string;
    operatingHours: {
        open: string;
        close: string;
    };
}

@Component({
    selector: 'app-add-user',
    imports: [
        MatSelect,
        MatOption,

        MatButton,
        MatIcon,
        ReactiveFormsModule,
        FormsModule,
        MatSlideToggleModule,
        TranslocoPipe,

        MatSelectTrigger,
        MatFormField,
        MatInput,
        NgIf

    ],
    templateUrl: './add-user.component.html',
    standalone: true,
    styleUrl: './add-user.component.scss',
    changeDetection:ChangeDetectionStrategy.OnPush
})
export class AddUserComponent {
    currentStep = signal(0);
    userForm: FormGroup;
    restaurantForm: FormGroup;
    businessForm: FormGroup;
    form: FormGroup;
    selectedRole = signal<string | null>(null);

    // 👇 Computed booleans for template logic
    isLivreur = computed(() => this.selectedRole() === 'livreur');
    isRestaurantManager = computed(() => this.selectedRole() === 'restaurant-manager');
    error = signal<string | null>(null);
    constructor(public dialogRef: MatDialogRef<AddUserComponent>,private fb:FormBuilder,private userService:UserService) {
        this.form=this.fb.group({
            role: ['livreur', Validators.required],
            username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
            firstname: ['', Validators.required],
            lastname: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            phoneNumber: ['', [Validators.required, Validators.pattern(/^\+\d{1,3}\d{9,14}$/)]],
            password: [''],
            rib: [''],
            address: [''],
            matricule: [''],
            isBanned: [false]
        });
        this.selectedRole.set('livreur');
        effect(() => {
            const role = this.selectedRole();
            const controls = this.form.controls;

            if (role === 'restaurant-manager') {
                controls.password.setValidators([Validators.required, Validators.minLength(8)]);
            } else {
                controls.password.clearValidators();
                controls.password.setValue('');
            }

            if (role === 'livreur') {
                controls.address.setValidators([Validators.required]);
                controls.matricule.setValidators([Validators.required]);
            } else {
                controls.address.clearValidators();
                controls.address.setValue('');
                controls.matricule.clearValidators();
                controls.matricule.setValue('');
            }

            controls.password.updateValueAndValidity();
            controls.address.updateValueAndValidity();
            controls.matricule.updateValueAndValidity();
        });
        this.userForm = this.fb.group({
            username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
            firstname: ['', Validators.required],
            lastname: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            phoneNumber: ['', [Validators.required, Validators.pattern(/^\+\d{1,3}\d{9,14}$/)]],
            rib: ['', Validators.required]
        });

        this.restaurantForm = this.fb.group({
            restaurantName: ['', Validators.required],
            restaurantAddress: ['', Validators.required],
            restaurantPhone: ['', [Validators.required, Validators.pattern(/^\+\d{1,3}\d{9,14}$/)]],
            restaurantEmail: ['', [Validators.required, Validators.email]],
            cuisine: [[], Validators.required],
            description: ['', [Validators.required, Validators.minLength(10)]]
        });

        this.businessForm = this.fb.group({
            businessLicense: ['', Validators.required],
            taxId: ['', Validators.required],
            openTime: ['', Validators.required],
            closeTime: ['', Validators.required]
        });
    }

    closeDialog(): void {
        this.dialogRef.close();
    }
    onRoleChange(role: string) {
        this.selectedRole.set(role);
    }
    submit() {
        if (this.form.invalid) return;

        this.error.set(null); // reset error
        const payload = this.form.value;

        switch (this.selectedRole()) {
            case 'livreur': {
                const livreurPayload: RegisterLivreurRequest = {
                    username: payload.username,
                    firstname: payload.firstname,
                    lastname: payload.lastname,
                    email: payload.email,
                    phoneNumber: payload.phoneNumber,
                    rib: payload.rib,
                    address: payload.address,
                    matricule: payload.matricule,
                };
                this.userService.registerLivreur(livreurPayload).pipe(
                    catchError((err) => {
                        this.error.set(err?.error?.message || 'Une erreur est survenue.');
                        return of(null);
                    })
                ).subscribe((result) => {
                    if (result) this.dialogRef.close();
                });
                break;
            }

            case 'financier': {
                const financierPayload: RegisterFinancierRequest = {
                    username: payload.username,
                    firstname: payload.firstname,
                    lastname: payload.lastname,
                    email: payload.email,
                    phoneNumber: payload.phoneNumber,
                    rib: payload.rib,
                };
                this.userService.registerFinancier(financierPayload).pipe(
                    catchError((err) => {
                        this.error.set(err?.error?.message || 'Une erreur est survenue.');
                        return of(null);
                    })
                ).subscribe((result) => {
                    if (result) this.dialogRef.close();
                });
                break;
            }

            case 'restaurant-manager': {
                const managerPayload: RegisterRestaurantManagerRequest = {
                    username: payload.username,
                    firstname: payload.firstname,
                    lastname: payload.lastname,
                    email: payload.email,
                    phoneNumber: payload.phoneNumber,
                    rib: payload.rib,
                };
                this.userService.registerRestaurantManager(managerPayload).pipe(
                    catchError((err) => {
                        this.error.set(err?.error?.message || 'Une erreur est survenue.');
                        return of(null);
                    })
                ).subscribe((result) => {
                    if (result) this.dialogRef.close();
                });
                break;
            }

            default:
                console.warn('Rôle non supporté');
                break;
        }
    }

    isCurrentStepValid(): boolean {
        switch (this.currentStep()) {
            case 0: return this.userForm.valid;
            case 1: return this.restaurantForm.valid;
            case 2: return this.businessForm.valid;
            default: return false;
        }
    }

    nextStep(): void {
        if (this.isCurrentStepValid() && this.currentStep() < 2) {
            this.currentStep.set(this.currentStep() + 1);
        }
    }

    previousStep(): void {
        if (this.currentStep() > 0) {
            this.currentStep.set(this.currentStep() - 1);
        }
    }



    submitForm(): void {
        if (!this.isCurrentStepValid()) return;

        this.error.set(null);

        const payload: RestaurantManagerFullRequest = {
            ...this.userForm.value,
            ...this.restaurantForm.value,
            ...this.businessForm.value,
            operatingHours: {
                open: this.businessForm.value.openTime,
                close: this.businessForm.value.closeTime
            }
        };

        // Call your service method here
        this.userService.registerRestaurantManager(payload).pipe(
            catchError((err) => {
                this.error.set(err?.error?.message || 'Une erreur est survenue.');
                return of(null);
            })
        ).subscribe((result) => {
            if (result) {
                this.dialogRef.close(result);
            }
        });
    }

}
