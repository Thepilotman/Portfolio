import { Component, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';

@Component({
  selector: 'app-hero',
  imports: [CommonModule],
  templateUrl: './hero.html',
  styleUrl: './hero.scss'
})
export class HeroComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private dnaGroup!: THREE.Group;
  private animationId: number = 0;
  private mouseX: number = 0;
  private mouseY: number = 0;

  ngOnInit() { }

  ngAfterViewInit() {
    this.initThree();
    this.createDNAHelix();
    this.animate();
    this.addEventListeners();
  }

  ngOnDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
    window.removeEventListener('resize', this.onWindowResize.bind(this));
    window.removeEventListener('mousemove', this.onMouseMove.bind(this));
  }

  private initThree() {
    const canvas = this.canvasRef.nativeElement;

    this.scene = new THREE.Scene();
    this.scene.background = null;

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.z = 4;

    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  private createDNAHelix() {
    this.dnaGroup = new THREE.Group();

    const helixRadius = 1.5;
    const helixHeight = 8;
    const turns = 3;
    const pointsPerTurn = 50;
    const totalPoints = pointsPerTurn * turns;

    // Create the two helical strands
    const strand1Geometry = new THREE.BufferGeometry();
    const strand2Geometry = new THREE.BufferGeometry();
    const positions1: number[] = [];
    const positions2: number[] = [];

    for (let i = 0; i < totalPoints; i++) {
      const t = i / totalPoints;
      const angle = t * turns * Math.PI * 2;
      const y = (t - 0.5) * helixHeight;

      // Strand 1
      const x1 = Math.cos(angle) * helixRadius;
      const z1 = Math.sin(angle) * helixRadius;
      positions1.push(x1, y, z1);

      // Strand 2 (opposite side)
      const x2 = Math.cos(angle + Math.PI) * helixRadius;
      const z2 = Math.sin(angle + Math.PI) * helixRadius;
      positions2.push(x2, y, z2);
    }

    strand1Geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions1), 3));
    strand2Geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions2), 3));

    const strandMaterial = new THREE.LineBasicMaterial({
      color: 0x00f3ff,
      linewidth: 3,
      transparent: true,
      opacity: 0.9
    });

    const strand1 = new THREE.Line(strand1Geometry, strandMaterial);
    const strand2 = new THREE.Line(strand2Geometry, strandMaterial);

    this.dnaGroup.add(strand1);
    this.dnaGroup.add(strand2);

    // Create connecting bridges
    const bridgeGeometry = new THREE.BufferGeometry();
    const bridgePositions: number[] = [];

    for (let i = 0; i < totalPoints; i += 5) {
      const t = i / totalPoints;
      const angle = t * turns * Math.PI * 2;
      const y = (t - 0.5) * helixHeight;

      const x1 = Math.cos(angle) * helixRadius;
      const z1 = Math.sin(angle) * helixRadius;

      const x2 = Math.cos(angle + Math.PI) * helixRadius;
      const z2 = Math.sin(angle + Math.PI) * helixRadius;

      bridgePositions.push(x1, y, z1, x2, y, z2);
    }

    bridgeGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bridgePositions), 3));

    const bridgeMaterial = new THREE.LineBasicMaterial({
      color: 0xff00ff,
      transparent: true,
      opacity: 0.6
    });

    const bridges = new THREE.LineSegments(bridgeGeometry, bridgeMaterial);
    this.dnaGroup.add(bridges);

    // Create glowing spheres at strand points
    const sphereGeometry = new THREE.IcosahedronGeometry(0.08, 2);
    const sphereMaterial1 = new THREE.MeshStandardMaterial({
      color: 0x00f3ff,
      emissive: 0x00f3ff,
      emissiveIntensity: 0.6,
      metalness: 0.6,
      roughness: 0.4
    });

    const sphereMaterial2 = new THREE.MeshStandardMaterial({
      color: 0xff00ff,
      emissive: 0xff00ff,
      emissiveIntensity: 0.6,
      metalness: 0.6,
      roughness: 0.4
    });

    for (let i = 0; i < totalPoints; i += 8) {
      const t = i / totalPoints;
      const angle = t * turns * Math.PI * 2;
      const y = (t - 0.5) * helixHeight;

      // Spheres on strand 1
      const sphere1 = new THREE.Mesh(sphereGeometry, sphereMaterial1);
      sphere1.position.set(
        Math.cos(angle) * helixRadius,
        y,
        Math.sin(angle) * helixRadius
      );
      this.dnaGroup.add(sphere1);

      // Spheres on strand 2
      const sphere2 = new THREE.Mesh(sphereGeometry, sphereMaterial2);
      sphere2.position.set(
        Math.cos(angle + Math.PI) * helixRadius,
        y,
        Math.sin(angle + Math.PI) * helixRadius
      );
      this.dnaGroup.add(sphere2);
    }

    this.scene.add(this.dnaGroup);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x00f3ff, 0.6);
    directionalLight.position.set(5, 5, 5);
    this.scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xff00ff, 0.5);
    pointLight.position.set(-5, 0, 5);
    this.scene.add(pointLight);
  }

  private animate = () => {
    this.animationId = requestAnimationFrame(this.animate);

    // Rotate the DNA helix
    this.dnaGroup.rotation.z += 0.005;
    this.dnaGroup.rotation.x += 0.001;

    // Mouse interaction
    this.dnaGroup.rotation.y += this.mouseX * 0.00001;

    // Gentle bobbing motion
    this.dnaGroup.position.y = Math.sin(Date.now() * 0.0005) * 0.3;

    this.renderer.render(this.scene, this.camera);
  }

  private addEventListeners() {
    window.addEventListener('resize', this.onWindowResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
  }

  private onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private onMouseMove(event: MouseEvent) {
    this.mouseX = event.clientX - window.innerWidth / 2;
  }

  scrollToProjects() {
    const element = document.querySelector('#projects');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
