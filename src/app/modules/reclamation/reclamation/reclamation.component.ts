import {ChangeDetectionStrategy, Component, computed, signal} from '@angular/core';
import {FormsModule} from "@angular/forms";

interface Claim {
    id: string;
    client: {
        name: string;
        email: string;
    };
    subject: string;
    category: string;
    priority: 'Élevé' | 'Urgent' | 'Moyen';
    status: 'En attente' | 'En traitement' | 'Résolu' | 'Escaladé';
    created: string;
    comments: number;
}
@Component({
    selector: 'app-reclamation',
    imports: [
        FormsModule
    ],
    templateUrl: './reclamation.component.html',
    standalone: true,
    styleUrl: './reclamation.component.scss',
    changeDetection:ChangeDetectionStrategy.OnPush
})
export class ReclamationComponent {
    searchTerm = signal('');

    claims = signal<Claim[]>([
        {
            id: '#CLM001',
            client: {
                name: 'Thomas Durand',
                email: 'thomas.durand@email.com'
            },
            subject: 'Commande incomplète - Produits manquants',
            category: 'Livraison',
            priority: 'Élevé',
            status: 'En attente',
            created: '7j',
            comments: 2
        },
        {
            id: '#CLM002',
            client: {
                name: 'Sophie Martin',
                email: 'sophie.martin@email.com'
            },
            subject: 'Retard de livraison important',
            category: 'Livraison',
            priority: 'Urgent',
            status: 'En traitement',
            created: '7j',
            comments: 1
        },
        {
            id: '#CLM003',
            client: {
                name: 'Lucas Petit',
                email: 'lucas.petit@email.com'
            },
            subject: 'Erreur de facturation - Double débit',
            category: 'Facturation',
            priority: 'Moyen',
            status: 'Résolu',
            created: '9j',
            comments: 1
        },
        {
            id: '#CLM004',
            client: {
                name: 'Marie Dubois',
                email: 'marie.dubois@email.com'
            },
            subject: 'Qualité de produit décevante',
            category: 'Produit',
            priority: 'Moyen',
            status: 'Escaladé',
            created: '8j',
            comments: 2
        },
        {
            id: '#CLM005',
            client: {
                name: 'Pierre Leroy',
                email: 'pierre.leroy@email.com'
            },
            subject: 'Service client impoli',
            category: 'Service',
            priority: 'Élevé',
            status: 'En traitement',
            created: '8j',
            comments: 0
        }
    ]);

    // Computed signals for statistics
    totalClaims = computed(() => this.claims().length);
    pendingClaims = computed(() => this.claims().filter(c => c.status === 'En attente').length);
    resolvedClaims = computed(() => this.claims().filter(c => c.status === 'Résolu').length);
    escalatedClaims = computed(() => this.claims().filter(c => c.status === 'Escaladé').length);

    // Filtered claims based on search term
    filteredClaims = computed(() => {
        const term = this.searchTerm().toLowerCase();
        if (!term) return this.claims();

        return this.claims().filter(claim =>
            claim.client.name.toLowerCase().includes(term) ||
            claim.client.email.toLowerCase().includes(term) ||
            claim.subject.toLowerCase().includes(term) ||
            claim.id.toLowerCase().includes(term)
        );
    });

}
