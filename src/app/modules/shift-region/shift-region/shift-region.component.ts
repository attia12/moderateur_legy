import {ChangeDetectionStrategy, Component, signal} from '@angular/core';
import {MapComponent} from "../presentation/components/map/map.component";
import {RegionDetailsComponent} from "../presentation/components/region-details/region-details.component";
import {MatIcon} from "@angular/material/icon";
import {NgClass} from "@angular/common";
import {ShiftDemandComponent} from "../presentation/pages/shift-demand/shift-demand.component";

@Component({
    selector: 'app-shift-region',
    imports: [
        MapComponent,
        RegionDetailsComponent,
        MatIcon,
        NgClass,
        ShiftDemandComponent
    ],
    templateUrl: './shift-region.component.html',
    standalone: true,
    styleUrl: './shift-region.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShiftRegionComponent {
    activeTab = signal<'regions' | 'shifts'>('regions');

}
