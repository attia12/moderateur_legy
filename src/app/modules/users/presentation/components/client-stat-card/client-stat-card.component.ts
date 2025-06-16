import {ChangeDetectionStrategy, Component, computed, input} from '@angular/core';
import {MatIcon} from "@angular/material/icon";
import {CurrencyPipe} from "@angular/common";

@Component({
    selector: 'app-client-stat-card',
    imports: [
        MatIcon,

    ],
    templateUrl: './client-stat-card.component.html',
    standalone: true,
    styleUrl: './client-stat-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ClientStatCardComponent {

    users = input<any[]>([]);
    search = input('');
    selectedRole = input('');

    filteredClients = computed(() => {
        const term = this.search().toLowerCase();
        return this.users().filter(u =>
            u.role === 'CLIENT' &&
            (u.firstname.toLowerCase().includes(term) ||
                u.lastname.toLowerCase().includes(term) ||
                u.email?.toLowerCase().includes(term))
        );
    });

    totalOrders = computed(() =>
        this.filteredClients().reduce((sum, u) => sum + (u.totalOrders || 0), 0)
    );

    totalAmount = computed(() =>
        this.filteredClients().reduce((sum, u) => sum + (u.totalAmountSpent || 0), 0)
    );

}
