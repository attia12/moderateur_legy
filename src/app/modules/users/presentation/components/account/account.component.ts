import { TextFieldModule } from '@angular/cdk/text-field';
import { ChangeDetectionStrategy, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {UserService} from "../../../domain/services/user.service";
import {take} from "rxjs";

@Component({
    selector       : 'settings-account',
    templateUrl    : './account.component.html',
    encapsulation  : ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone     : true,
    imports        : [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatIconModule, MatInputModule, TextFieldModule, MatSelectModule, MatOptionModule, MatButtonModule],
})
export class SettingsAccountComponent implements OnInit
{
    accountForm: UntypedFormGroup;

    /**
     * Constructor
     */
    constructor(
        private _formBuilder: UntypedFormBuilder,
        private _userService: UserService
    )
    {
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void
    {
        // Create the form
        // Create the form
        this.accountForm = this._formBuilder.group({
            firstName: [''],
            lastName: [''],
            username: [''],
            title: [''],
            company: [''],
            about: [''],
            email: ['', Validators.email],
            phoneNumber: [''],
            country: [''],
            language: [''],
        });


        this._userService.userProfile$
            .pipe(take(1))
            .subscribe(profile => {
                if (profile) {

                    this.accountForm.patchValue({
                        firstName: profile.firstname || '',
                        lastName: profile.lastname || '',
                        username: profile.username,
                        title: profile.title,
                        company: profile.company,
                        about: profile.about,
                        email: profile.email,
                        phoneNumber: profile.phoneNumber,
                        country: profile.country,
                        language: profile.language,
                    });
                }
            });
    }
}
