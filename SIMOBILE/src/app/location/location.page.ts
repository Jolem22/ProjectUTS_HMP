import { Component, OnInit } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import * as L from 'leaflet';
import { InfoLocation } from '../services/info-location';

@Component({
  selector: 'app-location',
  templateUrl: './location.page.html',
  styleUrls: ['./location.page.scss'],
  standalone: false,
})
export class LocationPage implements OnInit {
  lat: number = 0;
  lon: number = 0;
  lat2: number = 0;
  lon2: number = 0;
  map: any;
  markerLokasi: any;
  markerLokasi2: any;
  isAlertOpen = false;
  judulToko = '';
  informasiToko = '';

  constructor(
    private cdr: ChangeDetectorRef,
    private il: InfoLocation,
  ) {}

  ngOnInit() {
    this.lat = -7.237194;
    this.lon = 112.740542;
    this.lat2 = -7.320808;
    this.lon2 = 112.763605;
    this.initializeMap();
    this.getCoordinates();
  }

  ionViewDidEnter() {
    if (this.map) {
      this.map.invalidateSize();
    }
  }

  getCoordinates() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.cdr.markForCheck();
        },
        (error) => {
          console.error('Error getting location', error);
        },
      );
    } else {
      console.error('Geolocation is not supported in this browser.');
    }
  }

  initializeMap() {
    // Create a map centered at a specific location
    this.map = L.map('map').setView([this.lat, this.lon], 13);
    // Add a gmap street tile layer (you may use other providers, like bing OpenStreetMap, mapbox, etc.. )
    const googleStreets = L.tileLayer(
      'http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] },
    );
    googleStreets.addTo(this.map);

    var markerIcon = L.icon({
      iconUrl:
        'https://toppng.com/uploads/preview/in-location-map-icon-navigation-symbol-ma-google-maps-marker-blue-11562916561qaf3tyejum.png',
      iconSize: [50, 50],
      iconAnchor: [25, 50],
    });
    const dataToko = this.il.getDataToko();

    dataToko.forEach((toko) => {
      const marker = L.marker([toko.latitude, toko.longitude], {
        icon: markerIcon,
      });

      marker.addTo(this.map);

      marker.on('click', () => {
        this.tampilkanInfoToko(toko);
      });
    });
  }

  tampilkanInfoToko(toko: any) {
    this.judulToko = toko.nama;
    this.informasiToko =
      `Alamat: ${toko.alamat}. ` +
      `Jam Operasional: ${toko.jam}`;

    this.isAlertOpen = true;
    this.cdr.detectChanges();
  }
}
