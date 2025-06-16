import {ChangeDetectionStrategy, Component, computed, effect, OnInit, signal} from '@angular/core';
import {User} from "../domain/models/user.model";

import {NgClass, NgIf} from "@angular/common";
import {MatButtonModule} from "@angular/material/button";
import {MatIconModule} from "@angular/material/icon";
import {MatMenuModule} from "@angular/material/menu";


import {MatTableModule} from "@angular/material/table";
import {MatOption, MatSelect} from "@angular/material/select";
import {LottieComponent} from "ngx-lottie";
import {MatDialog} from "@angular/material/dialog";
import {AddUserComponent} from "../presentation/components/add-user/add-user.component";
import {UserService} from "../domain/services/user.service";
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import Swal from "sweetalert2";
import {Subject} from "rxjs";
import {TranslocoPipe, TranslocoService} from "@jsverse/transloco";
import {UserStatCardComponent} from "../presentation/components/user-stat-card/user-stat-card.component";
import {ClientStatCardComponent} from "../presentation/components/client-stat-card/client-stat-card.component";





@Component({
    selector: 'app-list-users',
    imports: [
        MatTableModule,


        MatMenuModule,
        MatButtonModule,
        MatIconModule,


        NgClass,
        MatSelect,
        MatOption,
        LottieComponent,
        MatPaginator,
        NgIf,
        TranslocoPipe,
        UserStatCardComponent,
        ClientStatCardComponent,

    ],
    templateUrl: './list-users.component.html',
    standalone: true,
    styleUrl: './list-users.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListUsersComponent implements OnInit{

    private _unsubscribeAll: Subject<any> = new Subject<any>();
     lottieOptions = {
        path: '/no_user_found.json',
        loop: true,
        autoplay: true,
    };
    search = signal('');
    selectedRole = signal('');
    roles = signal(['LIVREUR', 'CLIENT', 'FINANCIER', 'RESTAURANT_MANAGER']);

    displayedColumns = ['utilisateur', 'email', 'role', 'telephone', 'statut', 'actions'];

    users = signal<User[]>([

    ]);
    // Pagination state
    pageIndex = signal(0);
    pageSize = signal(5);


    constructor(private dialog: MatDialog,private userService:UserService,
                private _translocoService: TranslocoService
                ) {
        effect(() => {
            this.search();
            this.selectedRole();
            this.pageIndex.set(0);
        });

    }

    ngOnInit(): void {
        console.log('Active Lang:', this._translocoService.getActiveLang());
        console.log('Translation test:', this._translocoService.translate('search-user'));

        this.userService.data$.subscribe((data) => {
            this.users.set(data);
        });

        // 👇 Reset to first page when search or role changes

    }

    filteredUsers = computed(() => {
        return this.users().filter((user) => {
            const matchesRole = this.selectedRole() ? user.role === this.selectedRole() : true;

            const fullName = `${user.firstname} ${user.lastname}`.toLowerCase();
            const email = user.email?.toLowerCase() || '';
            const search = this.search().toLowerCase();

            const matchesSearch =
                !search ||
                fullName.includes(search) ||
                email.includes(search);

            return matchesRole && matchesSearch;
        });
    });
    paginatedUsers = computed(() => {
        const start = this.pageIndex() * this.pageSize();
        const end = start + this.pageSize();
        return this.filteredUsers().slice(start, end);
    });

    // Handle pagination change
    onPageChange(event: PageEvent): void {
        this.pageIndex.set(event.pageIndex);
        this.pageSize.set(event.pageSize);
    }


    roleClass(role: string): string {
        return {
            ADMINISTRATEUR: 'bg-[#D32701]',
            LIVREUR: 'bg-[#FF680D]',
            CLIENT: 'bg-[#441406]',
            FINANCIER: 'bg-[#5CAC0E]',
            RESTAURANT_MANAGER: 'bg-[#FF680D]' // ← replace if you have a different hex
        }[role.toUpperCase()] || 'bg-gray-200';
    }




    openAddUserDialog(): void {
        this.dialog.open(AddUserComponent, {
            width: '500px',
            height: 'auto'
        });
    }
    deleteUser(userId: string): void {
        Swal.fire({
            title: 'Êtes-vous sûr ?',
            text: 'Cette action supprimera l’utilisateur définitivement.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#D32701',
            cancelButtonColor: '#5CAC0E',
            confirmButtonText: 'Oui, supprimer',
            cancelButtonText: 'Annuler'
        }).then((result) => {
            if (result.isConfirmed) {
                this.userService.deleteUser(userId).subscribe(() => {
                    Swal.fire({
                        icon: 'success',
                        title: 'Supprimé',
                        text: 'L’utilisateur a été supprimé avec succès.',
                        timer: 2000,
                        showConfirmButton: false,
                        toast: true,
                        position: 'top-end'
                    });
                });
            }
        });
    }

    banUser(userId: string): void {
        Swal.fire({
            title: 'Confirmer le bannissement',
            text: 'Voulez-vous vraiment bannir cet utilisateur ?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#D32701',
            cancelButtonColor: '#5CAC0E',
            confirmButtonText: 'Oui, bannir',
            cancelButtonText: 'Annuler'
        }).then((result) => {
            if (result.isConfirmed) {
                this.userService.banUser(userId).subscribe(() => {
                    Swal.fire({
                        icon: 'success',
                        title: 'Utilisateur banni',
                        text: 'L’utilisateur a été banni avec succès.',
                        timer: 2000,
                        showConfirmButton: false,
                        toast: true,
                        position: 'top-end'
                    });
                });
            }
        });
    }
}
