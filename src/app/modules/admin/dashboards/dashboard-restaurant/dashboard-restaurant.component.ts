import {ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, signal} from '@angular/core';
import {
    ApexAxisChartSeries,
    ApexChart,
    ApexDataLabels, ApexFill, ApexLegend, ApexNonAxisChartSeries,
    ApexPlotOptions, ApexResponsive,
    ApexStroke,
    ApexXAxis,
    ChartComponent
} from "ng-apexcharts";
import {Subject, takeUntil} from "rxjs";
import {StatistiqueService} from "../domain/services/statistique.service";

@Component({
    selector: 'app-dashboard-restaurant',
    imports: [
        ChartComponent

    ],
    templateUrl: './dashboard-restaurant.component.html',
    standalone: true,
    styleUrl: './dashboard-restaurant.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardRestaurantComponent implements OnInit,OnDestroy{

    private _unsubscribeAll: Subject<any> = new Subject<any>();
    readonly kpis = signal<
        { label: string; value: string | number }[]
    >([]);
    /* ──────────────── Bar chart ──────────────── */

    readonly topRestaurantsSeries = signal<ApexAxisChartSeries>([
        { name: 'Commandes', data: [] },
    ]);

    readonly barChartOptions = signal<ApexChart>({
        type: 'bar',
        toolbar: { show: false },
        height: 300
    });
    readonly barPlotOptions = signal<ApexPlotOptions>({
        bar: {
            columnWidth: '45%',
            distributed: true
        }
    });
    readonly barXAxis = signal<ApexXAxis>({
        categories: []
    });
    readonly barStroke = signal<ApexStroke>({ show: false });
    readonly barDataLabels = signal<ApexDataLabels>({ enabled: false });

    /* ──────────────── Pie chart ──────────────── */
    readonly geoSeries = signal<ApexNonAxisChartSeries>([]);  // ← was a plain const
    readonly geoLabels = signal<string[]>([]);               // ← was a plain const
    readonly geoChart  = signal<ApexChart>({ type: 'pie', toolbar: { show: false } });
    readonly geoLegend = signal<ApexLegend>({ show: false });
    readonly geoResponsive = signal<ApexResponsive[]>([
        { breakpoint: 992, options: { chart: { width: 280 } } },
    ]);


    /* ──────────────── Line chart ──────────────── */
    readonly monthlySeries: ApexAxisChartSeries = [
        { name: 'CA (€)', data: [40_000, 42_000, 55_000, 65_000, 60_000, 70_000] }
    ];
    readonly lineChart = signal<ApexChart>({
        type: 'line',
        height: 240,
        toolbar: { show: false },
        zoom: { enabled: false }
    });
    readonly lineStroke = signal<ApexStroke>({ curve: 'smooth', width: 3 });
    readonly lineXAxis = signal<ApexXAxis>({
        categories: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin']
    });
    readonly lineFill = signal<ApexFill>({ type: 'solid', opacity: 0.3 });
   constructor(private _statistiqueService:StatistiqueService, private _changeDetectorRef: ChangeDetectorRef) {
   }
    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    ngOnInit(): void {
        this._statistiqueService.data$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((data:any   ) =>
            {
                this.kpis.set([
                    { label: 'Total Restaurants', value: data.totalRestaurants },
                    { label: 'Total Commandes', value: data.totalOrders },
                    {
                        label: 'Chiffre d’affaires',
                        value: `${data.totalPlatformRevenue.toLocaleString('fr-FR', {
                            minimumFractionDigits: 2,
                        })} €`,
                    },
                ]);

                /* 2. Bar chart (top restaurants) */
                const top = data.topByOrders.slice(0, 5);
                this.topRestaurantsSeries.set([
                    { name: 'Commandes', data: top.map((r) => r.orderCount) },
                ]);
                this.barXAxis.set({ categories: top.map((r) => r.name) });

                this._changeDetectorRef.markForCheck();
            });

        this._statistiqueService.distributionByZone$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(zones => {
                this.geoSeries.set(zones.map(z => z.restaurantCount));
                this.geoLabels.set(zones.map(z => `${z.zoneId} : ${z.restaurantCount}`));

                this._changeDetectorRef.markForCheck();
            });
    }

}
