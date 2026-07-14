import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';

interface SignalNode {
  x: number;
  y: number;
  baseOpacity: number;
  phase: number;
}

interface SignalPulse {
  from: SignalNode;
  to: SignalNode;
  progress: number;
  speed: number;
}

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  styleUrl: './hero.scss'
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private nodes: SignalNode[] = [];
  private pulses: SignalPulse[] = [];
  private animationId = 0;
  private mouseX = 0;
  private mouseY = 0;
  private pulseTimeout: ReturnType<typeof setTimeout> | null = null;

  private readonly gridSpacing = 90;
  private readonly maxLinkDist = 160;
  private readonly nodeColor = '108, 123, 255';
  private readonly pulseColor = '62, 214, 196';

  private readonly reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private resizeObserver!: ResizeObserver;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.buildGrid();
    });
    this.resizeObserver.observe(canvas);

    if (this.reduceMotion) {
      // Draw a single static frame and skip the animation loop / pulses entirely
      this.resize();
      this.buildGrid();
      this.drawStaticFrame();
      return;
    }

    window.addEventListener('mousemove', this.onMouseMove);
    this.animate();
    this.scheduleNextPulse();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationId);
    if (this.pulseTimeout) clearTimeout(this.pulseTimeout);
    this.resizeObserver?.disconnect();
    window.removeEventListener('mousemove', this.onMouseMove);
  }

  scrollToProjects(): void {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  }

  private onMouseMove = (e: MouseEvent): void => {
    this.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    this.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  };

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }

  private buildGrid(): void {
    const canvas = this.canvasRef.nativeElement;
    this.nodes = [];
    const cols = Math.ceil(canvas.width / this.gridSpacing) + 1;
    const rows = Math.ceil(canvas.height / this.gridSpacing) + 1;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const offset = r % 2 === 0 ? 0 : this.gridSpacing / 2;
        this.nodes.push({
          x: c * this.gridSpacing + offset,
          y: r * this.gridSpacing,
          baseOpacity: 0.15 + Math.random() * 0.2,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
  }

  private scheduleNextPulse(): void {
    const delay = 1800 + Math.random() * 2200;
    this.pulseTimeout = setTimeout(() => {
      this.spawnPulse();
      this.scheduleNextPulse();
    }, delay);
  }

  private spawnPulse(): void {
    if (this.nodes.length < 2) return;
    const from = this.nodes[Math.floor(Math.random() * this.nodes.length)];

    const nearby = this.nodes.filter(n => {
      if (n === from) return false;
      const dx = n.x - from.x;
      const dy = n.y - from.y;
      return Math.sqrt(dx * dx + dy * dy) < this.maxLinkDist;
    });

    if (nearby.length === 0) return;
    const to = nearby[Math.floor(Math.random() * nearby.length)];

    this.pulses.push({ from, to, progress: 0, speed: 0.012 + Math.random() * 0.008 });
  }

  private drawStaticFrame(): void {
    const canvas = this.canvasRef.nativeElement;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const node of this.nodes) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.nodeColor}, ${node.baseOpacity})`;
      ctx.fill();
    }
  }

  private animate = (): void => {
    const canvas = this.canvasRef.nativeElement;
    const ctx = this.ctx;
    const time = performance.now() / 1000;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const shiftX = this.mouseX * 8;
    const shiftY = this.mouseY * 8;

    ctx.save();
    ctx.translate(shiftX, shiftY);

    for (const node of this.nodes) {
      const pulse = Math.sin(time * 0.6 + node.phase) * 0.5 + 0.5;
      const opacity = node.baseOpacity + pulse * 0.15;

      ctx.beginPath();
      ctx.arc(node.x, node.y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.nodeColor}, ${opacity})`;
      ctx.fill();
    }

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.progress += p.speed;

      if (p.progress >= 1) {
        this.pulses.splice(i, 1);
        continue;
      }

      const x = p.from.x + (p.to.x - p.from.x) * p.progress;
      const y = p.from.y + (p.to.y - p.from.y) * p.progress;
      const fade = Math.sin(p.progress * Math.PI);

      ctx.beginPath();
      ctx.moveTo(p.from.x, p.from.y);
      ctx.lineTo(p.to.x, p.to.y);
      ctx.strokeStyle = `rgba(${this.pulseColor}, ${fade * 0.25})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.pulseColor}, ${fade})`;
      ctx.shadowColor = `rgba(${this.pulseColor}, ${fade})`;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
    this.animationId = requestAnimationFrame(this.animate);
  };
}