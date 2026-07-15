import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

interface NetNode {
  x: number;
  y: number;
  delay: number;
}

interface NetConnection {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

@Component({
  selector: 'app-about',
  imports: [CommonModule],
  templateUrl: './about.html',
  styleUrl: './about.scss'
})
export class AboutComponent implements AfterViewInit, OnDestroy {
  @ViewChild('visualContainer') visualContainer!: ElementRef<HTMLDivElement>;

  skills = [
    'Machine Learning',
    'Deep Learning',
    'Natural Language Processing',
    'Computer Vision',
    'TensorFlow & PyTorch',
    'Neural Networks'
  ];

  // Neuron count per layer, left to right
  private readonly layerSizes = [4, 5, 5, 3];

  svgWidth = 400;
  svgHeight = 360;
  flatNodes: NetNode[] = [];
  connections: NetConnection[] = [];

  private resizeObserver?: ResizeObserver;
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return; // never touch DOM measurement APIs on the server

    // Let layout settle before first measurement (fonts, grid sizing, etc.)
    requestAnimationFrame(() => this.computeLayout());

    this.resizeObserver = new ResizeObserver(() => this.computeLayout());
    this.resizeObserver.observe(this.visualContainer.nativeElement);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private computeLayout(): void {
    const el = this.visualContainer?.nativeElement;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    this.svgWidth = Math.max(rect.width, 200);
    this.svgHeight = Math.max(rect.height, 240);

    const paddingX = this.svgWidth * 0.12;
    const paddingY = this.svgHeight * 0.1;
    const usableW = this.svgWidth - paddingX * 2;
    const usableH = this.svgHeight - paddingY * 2;

    const layers: NetNode[][] = this.layerSizes.map((count, layerIndex) => {
      const x = this.layerSizes.length === 1
        ? this.svgWidth / 2
        : paddingX + (usableW * layerIndex) / (this.layerSizes.length - 1);

      return Array.from({ length: count }, (_, neuronIndex) => {
        const y = count === 1
          ? this.svgHeight / 2
          : paddingY + (usableH * neuronIndex) / (count - 1);
        return { x, y, delay: (layerIndex * count + neuronIndex) * 0.12 };
      });
    });

    const connections: NetConnection[] = [];
    for (let l = 0; l < layers.length - 1; l++) {
      for (const from of layers[l]) {
        for (const to of layers[l + 1]) {
          connections.push({ x1: from.x, y1: from.y, x2: to.x, y2: to.y });
        }
      }
    }

    this.flatNodes = layers.flat();
    this.connections = connections;
  }
}