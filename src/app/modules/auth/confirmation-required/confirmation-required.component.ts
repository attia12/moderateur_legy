import {Component, ElementRef, inject, QueryList, ViewChildren, ViewEncapsulation} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { CodeInputModule } from 'angular-code-input';
import {AuthService} from "../domain/services/auth.service";
import {FuseAlertType} from "../../../../@fuse/components/alert";
interface CodeDigit {
    value: string;
    hasError: boolean;
}

interface StatusMessage {
    show: boolean;
    text: string;
    type: string;
}

@Component({
    selector: 'auth-confirmation-required',
    templateUrl: './confirmation-required.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
    styleUrls: ['./confirmation-required.component.scss'],
    imports: [RouterLink,  CodeInputModule],
})
export class AuthConfirmationRequiredComponent {
//     private route = inject(ActivatedRoute);
//     private router = inject(Router);
//     private authService = inject(AuthService);
//     email: string | null = null;
//     alert: { type: FuseAlertType; message: string } = {
//         type: 'success',
//         message: '',
//     };
//
//     showAlert: boolean = false;
//     /**
//      * Constructor
//      */
//
//     constructor() {
//         this.email = this.route.snapshot.queryParamMap.get('email');
//         console.log("this.email",this.email)
//     }
//     // this called every time when user changed the code
//     onCodeChanged(code: string) {
//         this.showAlert = false;
//     }
//
// // this called only if user entered full code
//     onCodeCompleted(code: string) {
//         if (!this.email) {
//             this.alert = {
//                 type: 'error',
//                 message: 'Email is missing, please restart the process.',
//             };
//             this.showAlert = true;
//             return;
//         }
//
//         this.authService.verifyResetCode(this.email, code).subscribe({
//             next: (res) => {
//                 if (res.valid) {
//                     this.router.navigate(['/reset-password'], {
//                         queryParams: { email: this.email,code:code },
//                     });
//                 } else {
//                     this.alert = {
//                         type: 'error',
//                         message: 'Invalid code, please check and try again.',
//                     };
//                     this.showAlert = true;
//                 }
//             },
//             error: () => {
//                 this.alert = {
//                     type: 'error',
//                     message: 'An error occurred, please try again later.',
//                 };
//                 this.showAlert = true;
//             },
//         });
//     }
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private authService = inject(AuthService);

    @ViewChildren('digitInput') digitInputs!: QueryList<ElementRef>;

    email: string | null = null;
    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    showAlert: boolean = false;

    // Professional code input properties
    codeDigits: CodeDigit[] = Array(6).fill(null).map(() => ({ value: '', hasError: false }));
    statusMessage: StatusMessage = { show: false, text: '', type: '' };
    isVerifying: boolean = false;

    constructor() {
        this.email = this.route.snapshot.queryParamMap.get('email');
        console.log("this.email", this.email);
    }

    ngAfterViewInit(): void {
        // Focus first input after view initialization
        setTimeout(() => {
            if (this.digitInputs?.first) {
                this.digitInputs.first.nativeElement.focus();
            }
        }, 100);
    }

    onDigitInput(event: Event, index: number): void {
        const input = event.target as HTMLInputElement;
        const value = input.value;

        // Only allow numbers
        if (!/^\d*$/.test(value)) {
            input.value = this.codeDigits[index].value;
            return;
        }

        this.codeDigits[index].value = value;
        this.codeDigits[index].hasError = false;

        if (value && index < this.codeDigits.length - 1) {
            // Move to next input
            const nextInput = this.digitInputs.toArray()[index + 1];
            nextInput.nativeElement.focus();
        }

        // Call original method for compatibility
        this.onCodeChanged(this.getCurrentCode());
        this.checkCompletion();
    }

    onDigitKeydown(event: KeyboardEvent, index: number): void {
        const input = event.target as HTMLInputElement;

        // Handle backspace
        if (event.key === 'Backspace' && !input.value && index > 0) {
            const prevInput = this.digitInputs.toArray()[index - 1];
            prevInput.nativeElement.focus();
            this.codeDigits[index - 1].value = '';
        }

        // Handle arrow keys
        if (event.key === 'ArrowLeft' && index > 0) {
            const prevInput = this.digitInputs.toArray()[index - 1];
            prevInput.nativeElement.focus();
        }
        if (event.key === 'ArrowRight' && index < this.codeDigits.length - 1) {
            const nextInput = this.digitInputs.toArray()[index + 1];
            nextInput.nativeElement.focus();
        }
    }

    onPaste(event: ClipboardEvent, index: number): void {
        event.preventDefault();
        const paste = event.clipboardData?.getData('text') || '';
        const digits = paste.replace(/\D/g, '').slice(0, 6);

        digits.split('').forEach((digit, i) => {
            if (this.codeDigits[i]) {
                this.codeDigits[i].value = digit;
                this.codeDigits[i].hasError = false;
            }
        });

        // Update input values
        this.digitInputs.toArray().forEach((input, i) => {
            input.nativeElement.value = this.codeDigits[i].value;
        });

        this.onCodeChanged(this.getCurrentCode());
        this.checkCompletion();
    }

    onDigitFocus(index: number): void {
        this.clearErrors();
    }

    private getCurrentCode(): string {
        return this.codeDigits.map(digit => digit.value).join('');
    }

    private checkCompletion(): void {
        const code = this.getCurrentCode();

        if (code.length === 6) {
            this.verifyCodeWithAnimation(code);
        }
    }

    private verifyCodeWithAnimation(code: string): void {
        if (this.isVerifying) return;

        this.isVerifying = true;
        this.showStatusMessage('Verifying code<span class="loading-dots"><span></span><span></span><span></span></span>', '');

        // Call your existing verification logic
        this.performVerification(code);
    }

    private performVerification(code: string): void {
        if (!this.email) {
            this.isVerifying = false;
            this.showStatusMessage('✗ Email is missing, please restart the process.', 'error');
            this.setAllDigitsError();

            this.alert = {
                type: 'error',
                message: 'Email is missing, please restart the process.',
            };
            this.showAlert = true;
            return;
        }

        this.authService.verifyResetCode(this.email, code).subscribe({
            next: (res) => {
                this.isVerifying = false;

                if (res.valid) {
                    this.showStatusMessage('✓ Code verified successfully!', 'success');
                    this.codeDigits.forEach(digit => digit.hasError = false);

                    // Navigate after a short delay to show success message
                    setTimeout(() => {
                        this.router.navigate(['/reset-password'], {
                            queryParams: { email: this.email, code: code },
                        });
                    }, 1000);
                } else {
                    this.showStatusMessage('✗ Invalid code, please check and try again.', 'error');
                    this.setAllDigitsError();

                    this.alert = {
                        type: 'error',
                        message: 'Invalid code, please check and try again.',
                    };
                    this.showAlert = true;

                    setTimeout(() => {
                        this.resetCode();
                    }, 2000);
                }
            },
            error: () => {
                this.isVerifying = false;
                this.showStatusMessage('✗ An error occurred, please try again later.', 'error');
                this.setAllDigitsError();

                this.alert = {
                    type: 'error',
                    message: 'An error occurred, please try again later.',
                };
                this.showAlert = true;

                setTimeout(() => {
                    this.resetCode();
                }, 2000);
            },
        });
    }

    private showStatusMessage(text: string, type: string): void {
        this.statusMessage = { show: true, text, type };
    }

    private clearErrors(): void {
        this.codeDigits.forEach(digit => digit.hasError = false);
        this.statusMessage.show = false;
        this.showAlert = false;
    }

    private setAllDigitsError(): void {
        this.codeDigits.forEach(digit => digit.hasError = true);
    }

    private resetCode(): void {
        this.codeDigits.forEach(digit => {
            digit.value = '';
            digit.hasError = false;
        });

        // Update input values
        this.digitInputs.toArray().forEach(input => {
            input.nativeElement.value = '';
        });

        // Focus first input
        if (this.digitInputs?.first) {
            this.digitInputs.first.nativeElement.focus();
        }

        this.showAlert = false;
        this.statusMessage.show = false;
    }

    // Keep original methods for compatibility
    onCodeChanged(code: string): void {
        this.showAlert = false;
    }

    onCodeCompleted(code: string): void {
        // This is now handled by verifyCodeWithAnimation
        // but kept for compatibility if needed elsewhere
    }

    // Method to manually resend code (you can call this from template)
    resendCode(): void {
        this.showStatusMessage('Code sent! Check your email.', 'success');
        setTimeout(() => {
            this.statusMessage.show = false;
        }, 3000);

        // Add your resend logic here if needed
        // this.authService.resendCode(this.email).subscribe(...)
    }
}
