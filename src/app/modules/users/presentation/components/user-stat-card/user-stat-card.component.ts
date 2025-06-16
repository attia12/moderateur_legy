import {ChangeDetectionStrategy, Component, computed, input, signal} from '@angular/core';
import {NgClass} from "@angular/common";
import {MatIcon} from "@angular/material/icon";

@Component({
    selector: 'app-user-stat-card',
    imports: [
        NgClass,
        MatIcon
    ],
    templateUrl: './user-stat-card.component.html',
    standalone: true,
    styleUrl: './user-stat-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserStatCardComponent {

    users = input<any[]>([]);
    selectedRole = input('');
    search = input('');

    filteredUsers = computed(() => {
        const searchTerm = this.search().toLowerCase();
        const role = this.selectedRole();

        return this.users().filter((u) => {
            const matchesSearch =
                u.firstname.toLowerCase().includes(searchTerm) ||
                u.lastname.toLowerCase().includes(searchTerm) ||
                (u.email?.toLowerCase() ?? '').includes(searchTerm);
            const matchesRole = role ? u.role === role : true;
            return matchesSearch && matchesRole;
        });
    });

    total = computed(() => this.filteredUsers().length);
    banned = computed(() => this.filteredUsers().filter(u => u.status === 'BANNED').length);

    title = computed(() => {
        const role = this.selectedRole();
        switch (role) {
            case 'CLIENT': return 'Clients';
            case 'LIVREUR': return 'Livreurs';
            case 'FINANCIER': return 'Financiers';
            case 'RESTAURANT_MANAGER': return 'Managers';
            default: return 'Total Utilisateurs';
        }
    });

    icon = computed(() => {
        const role = this.selectedRole();
        switch (role) {
            case 'CLIENT': return 'person';
            case 'LIVREUR': return 'delivery_dining';
            case 'FINANCIER': return 'attach_money';
            case 'RESTAURANT_MANAGER': return 'storefront';
            default: return 'group';
        }
    });

    iconBgClass = computed(() => {
        const role = this.selectedRole();
        switch (role) {
            case 'CLIENT': return 'bg-green-500 text-white p-4 rounded-xl shadow-lg';
            case 'LIVREUR': return 'bg-yellow-500 text-white p-4 rounded-xl shadow-lg';
            case 'FINANCIER': return 'bg-purple-500 text-white p-4 rounded-xl shadow-lg';
            case 'RESTAURANT_MANAGER': return 'bg-indigo-500 text-white p-4 rounded-xl shadow-lg';
            default: return 'bg-blue-500 text-white p-4 rounded-xl shadow-lg';
        }
    });

    cardColorClass = computed(() => {
        const role = this.selectedRole();
        switch (role) {
            case 'CLIENT': return 'border-green-200 hover:border-green-300 hover:shadow-green-100';
            case 'LIVREUR': return 'border-yellow-200 hover:border-yellow-300 hover:shadow-yellow-100';
            case 'FINANCIER': return 'border-purple-200 hover:border-purple-300 hover:shadow-purple-100';
            case 'RESTAURANT_MANAGER': return 'border-indigo-200 hover:border-indigo-300 hover:shadow-indigo-100';
            default: return 'border-blue-200 hover:border-blue-300 hover:shadow-blue-100';
        }
    });

    gradientClass = computed(() => {
        const role = this.selectedRole();
        switch (role) {
            case 'CLIENT': return 'from-green-500 to-green-600';
            case 'LIVREUR': return 'from-yellow-500 to-yellow-600';
            case 'FINANCIER': return 'from-purple-500 to-purple-600';
            case 'RESTAURANT_MANAGER': return 'from-indigo-500 to-indigo-600';
            default: return 'from-blue-500 to-blue-600';
        }
    });

    progressBarClass = computed(() => {
        const role = this.selectedRole();
        switch (role) {
            case 'CLIENT': return 'bg-gradient-to-r from-green-400 to-green-600';
            case 'LIVREUR': return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
            case 'FINANCIER': return 'bg-gradient-to-r from-purple-400 to-purple-600';
            case 'RESTAURANT_MANAGER': return 'bg-gradient-to-r from-indigo-400 to-indigo-600';
            default: return 'bg-gradient-to-r from-blue-400 to-blue-600';
        }
    });

    progressPercentage = computed(() => {
        const total = this.total();
        const maxUsers = Math.max(...this.users().map(u => 1)) * 100; // Adjust based on your data
        return Math.min((total / (maxUsers || 1)) * 100, 100);
    });
}
