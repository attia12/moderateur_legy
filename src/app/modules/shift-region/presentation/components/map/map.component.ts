import {AfterViewInit, Component, ElementRef, inject, signal, ViewChild} from '@angular/core';
import {GoogleMap} from "@angular/google-maps";
import {RegionDialogComponent} from "../region-dialog/region-dialog.component";

import {MatDialog} from "@angular/material/dialog";
import {MatButton, MatFabButton} from "@angular/material/button";
import {Region} from "../../../domain/models/region-request";
import {ShiftService} from "../../../domain/services/shift.service";
import {NgIf} from "@angular/common";

import {RegionStoreService} from "../../../domain/services/region-store.service";
import {ShiftStateService} from "../../../domain/services/shift-state.service";
import {AddShiftDialogComponent} from "../add-shift-dialog/add-shift-dialog.component";
import {Router} from "@angular/router";


@Component({
    selector: 'app-map',
    imports: [

        MatButton,
        NgIf,
        MatFabButton
    ],
    templateUrl: './map.component.html',
    standalone: true,
    styleUrl: './map.component.scss'
})
export class MapComponent implements AfterViewInit {
    @ViewChild('mapRef') mapRef!: ElementRef;
    map!: google.maps.Map;
    drawingManager!: google.maps.drawing.DrawingManager;

    dialog = inject(MatDialog);
    regionService = inject(ShiftService);
    regionStore=inject(RegionStoreService) ;
   router=inject(Router);

    shiftRegions: Region[] = [];
    isEditing = false;
    editingPolygon: google.maps.Polygon | null = null;
    editingRegion: Region | null = null;
    private renderedPolygons = new Map<string, google.maps.Polygon>();
    private renderedMarkers = new Map<string, google.maps.Marker>();
    selectedRegion = signal<Region | null>(null);


    ngAfterViewInit(): void {
        this.initMap();

        this.regionService.data$.subscribe((regions) => {
            this.shiftRegions = regions;
            this.drawExistingRegions();
        });
        this.regionStore.editTriggered$.subscribe((regionToEdit) => {
            if (regionToEdit) {
                const polygon = this.findPolygonByRegionId(regionToEdit.id!);
                if (polygon) {
                    this.editRegion(regionToEdit, polygon);
                }
                this.regionStore.clearEditTrigger(); // ✅ Now works reliably
            }
        });


    }

    initMap() {
        this.map = new google.maps.Map(this.mapRef.nativeElement, {
            //center: { lat: 48.8566, lng: 2.3522 },
            center: { lat: 14.7167, lng: -17.4677 },
            zoom: 12
        });
    }


    drawExistingRegions() {
        // 🧹 Clear previous polygons
        this.renderedPolygons.forEach(p => p.setMap(null));
     this.renderedPolygons.clear();
        this.renderedMarkers.forEach(m => m.setMap(null));
        this.renderedMarkers .clear();

        for (const region of this.shiftRegions) {
            const polygon = new google.maps.Polygon({
                paths: region.path,
                fillColor: region.color,
                fillOpacity: 0.3,
                strokeColor: region.color,
                strokeWeight: 2,
                map: this.map
            });

            this.renderedPolygons.set(region.id!, polygon); // Track it

            // Handle click to show popup
            polygon.addListener('click', () => {
                const center = this.getPolygonCenter(region.path);
                this.showZonePopup(region, polygon, center);
            });

            const center = this.getPolygonCenter(region.path);
            new google.maps.Marker({
                position: center,
                map: this.map,
                label: region.zoneName
            });
        }
    }

    getPolygonCenter(path: { lat: number; lng: number }[]): google.maps.LatLngLiteral {
        let lat = 0, lng = 0;
        path.forEach(p => {
            lat += p.lat;
            lng += p.lng;
        });
        return {
            lat: lat / path.length,
            lng: lng / path.length
        };
    }

    onAddShift() {
        this.drawingManager = new google.maps.drawing.DrawingManager({
            drawingMode: google.maps.drawing.OverlayType.POLYGON,
            drawingControl: false,
            polygonOptions: {
                editable: true,
                draggable: false,
                fillColor: '#5CAC0E',
                fillOpacity: 0.4,
                strokeColor: '#5CAC0E',
                strokeWeight: 2
            }
        });

        this.drawingManager.setMap(this.map);

        google.maps.event.addListenerOnce(this.drawingManager, 'overlaycomplete', (event) => {
            const polygon = event.overlay as google.maps.Polygon;
            const path = polygon.getPath().getArray().map(p => ({ lat: p.lat(), lng: p.lng() }));
            this.drawingManager.setMap(null);

            // 🚫 Check if this path overlaps with existing polygons
            if (this.intersectsWithExistingRegion(path)) {
                polygon.setMap(null);
                alert(' Cette zone chevauche une autre zone existante. Veuillez dessiner une zone distincte.');
                return;
            }

            this.askRegionDetails(path, polygon);
        });
    }

    askRegionDetails(path: { lat: number; lng: number }[], polygon: google.maps.Polygon) {
        const dialogRef = this.dialog.open(RegionDialogComponent, {
            width: '300px',
            disableClose: true,
            data: { polygon }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                const region: Region = {

                    zoneName: result.zoneName,
                    color: result.color,

                    path
                };

                this.regionService.addRegion(region).subscribe();
            }
            else {

                polygon.setMap(null);
            }
        });
    }

    /**
     * Check if the new polygon intersects with any existing region
     */
    intersectsWithExistingRegion(newPath: { lat: number; lng: number }[]): boolean {
        const newPolygon = new google.maps.Polygon({ paths: newPath });

        return this.shiftRegions.some(region => {
            const existingPolygon = new google.maps.Polygon({ paths: region.path });

            // Check if any point in new region lies in existing polygon
            for (const point of newPath) {
                const latLng = new google.maps.LatLng(point.lat, point.lng);
                if (google.maps.geometry.poly.containsLocation(latLng, existingPolygon)) {
                    return true;
                }
            }

            // Check if any point in existing region lies in new polygon
            for (const point of region.path) {
                const latLng = new google.maps.LatLng(point.lat, point.lng);
                if (google.maps.geometry.poly.containsLocation(latLng, newPolygon)) {
                    return true;
                }
            }

            return false;
        });
    }

    private showZonePopup(region: Region, polygon: google.maps.Polygon, position: google.maps.LatLngLiteral) {
        this.regionStore.selectRegion(region);
        this.selectedRegion.set(region);
    }



    editRegion(region: Region, polygon: google.maps.Polygon) {
        this.isEditing = true;
        this.editingPolygon = polygon;
        this.editingRegion = region;
        polygon.setEditable(true);
    }
    finishPolygonEdit() {
        if (!this.editingPolygon || !this.editingRegion) return;

        this.editingPolygon.setEditable(false);
        this.isEditing = false;

        const newPath = this.editingPolygon.getPath().getArray().map(p => ({
            lat: p.lat(),
            lng: p.lng()
        }));

        const dialogRef = this.dialog.open(RegionDialogComponent, {
            width: '300px',
            data: {
                zoneName: this.editingRegion.zoneName,
                color: this.editingRegion.color
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                const updated: Region = {
                    ...this.editingRegion!,
                    zoneName: result.zoneName,
                    color: result.color,
                    path: newPath
                };

                this.regionService.updateRegion(updated).subscribe(() => {
                    this.editingPolygon?.setMap(null);
                    this.editingPolygon = null;
                    this.editingRegion = null;

                    this.regionService.data$.subscribe((regions) => {
                        this.shiftRegions = regions;
                        this.drawExistingRegions();
                    });
                });
            } else {
                // Cancel editing
                this.editingPolygon = null;
                this.editingRegion = null;
            }
        });
    }

    private findPolygonByRegionId(id: string): google.maps.Polygon | null {
        return this.renderedPolygons.get(id) || null;
    }

    onAddShiftForZone() {
        const selected = this.selectedRegion();

        if (!selected) {
            alert('Veuillez sélectionner une zone pour ajouter un shift.');
            return;
        }

        this.dialog.open(AddShiftDialogComponent, {

            data: {
                zoneId: selected.id,
                zoneName: selected.zoneName
            },
            // Remove white background and add custom styling
            panelClass: 'transparent-dialog',
            hasBackdrop: true,
            backdropClass: 'dialog-backdrop'
        });
    }

    seeShiftForZone() {
        this.regionStore.selectedRegion();

        this.router.navigate(['/dashboards/shift-region/shift-by-zone'])
    }
}
