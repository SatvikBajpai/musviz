class MusicVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.currentStyle = 'frequency-bars';
        this.colorScheme = 'rainbow';
        this.sensitivity = 5;
        
        this.particles = [];
        this.beatPulse = 0;
        this.rotationAngle = 0;
        this.time = 0;
        
        this.colorPalettes = {
            rainbow: ['#ff0080', '#ff8000', '#ffff00', '#80ff00', '#00ff80', '#0080ff', '#8000ff'],
            neon: ['#ff073a', '#ff9500', '#ffdd00', '#00ff41', '#0099ff', '#b300ff'],
            fire: ['#ff4500', '#ff6347', '#ff8c00', '#ffd700', '#ffff00', '#ff1493'],
            ocean: ['#000080', '#0066cc', '#0099ff', '#00ccff', '#00ffff', '#66ffcc']
        };
        
        this.setupCanvas();
        this.animate();
    }

    setupCanvas() {
        const resizeCanvas = () => {
            const rect = this.canvas.parentElement.getBoundingClientRect();
            this.canvas.width = Math.min(1200, rect.width - 40);
            this.canvas.height = Math.min(600, rect.height - 100);
            this.width = this.canvas.width;
            this.height = this.canvas.height;
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }

    updateVisualization(audioFeatures, beat) {
        if (!audioFeatures) return;
        
        this.audioFeatures = audioFeatures;
        this.beat = beat;
        
        if (beat && beat.detected) {
            this.beatPulse = beat.intensity;
            this.onBeatDetected(beat);
        } else {
            this.beatPulse *= 0.95;
        }
    }

    onBeatDetected(beat) {
        switch (this.currentStyle) {
            case 'particle-system':
                this.spawnBeatParticles(beat.intensity);
                break;
            case 'fractal-tree':
                this.triggerFractalPulse(beat.intensity);
                break;
        }
    }

    animate() {
        this.time += 0.016;
        this.rotationAngle += 0.01;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        if (this.audioFeatures) {
            switch (this.currentStyle) {
                case 'frequency-bars':
                    this.drawFrequencyBars();
                    break;
                case 'circular-wave':
                    this.drawCircularWave();
                    break;
                case 'particle-system':
                    this.drawParticleSystem();
                    break;
                case 'fractal-tree':
                    this.drawFractalTree();
                    break;
            }
        } else {
            this.drawIdleAnimation();
        }
        
        requestAnimationFrame(() => this.animate());
    }

    drawFrequencyBars() {
        const barCount = 128;
        const barWidth = this.width / barCount;
        const colors = this.colorPalettes[this.colorScheme];
        
        for (let i = 0; i < barCount; i++) {
            const frequency = this.audioFeatures.frequencyData[i] || 0;
            const barHeight = (frequency / 255) * this.height * (this.sensitivity / 5);
            
            const colorIndex = Math.floor((i / barCount) * colors.length);
            const nextColorIndex = (colorIndex + 1) % colors.length;
            const mixRatio = ((i / barCount) * colors.length) % 1;
            
            const color = this.interpolateColor(colors[colorIndex], colors[nextColorIndex], mixRatio);
            
            const alpha = 0.7 + (this.beatPulse * 0.3);
            this.ctx.fillStyle = color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
            
            const x = i * barWidth;
            const y = this.height - barHeight;
            
            this.ctx.fillRect(x, y, barWidth - 1, barHeight);
            
            if (this.beatPulse > 0.5) {
                this.ctx.fillStyle = `rgba(255, 255, 255, ${this.beatPulse * 0.3})`;
                this.ctx.fillRect(x, y, barWidth - 1, barHeight);
            }
        }
    }

    drawCircularWave() {
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const baseRadius = Math.min(this.width, this.height) / 6;
        const colors = this.colorPalettes[this.colorScheme];
        
        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(this.rotationAngle);
        
        const points = 180;
        for (let i = 0; i < points; i++) {
            const angle = (i / points) * Math.PI * 2;
            const frequencyIndex = Math.floor((i / points) * this.audioFeatures.frequencyData.length);
            const amplitude = this.audioFeatures.frequencyData[frequencyIndex] / 255;
            
            const radius = baseRadius + (amplitude * 100 * (this.sensitivity / 5)) + (this.beatPulse * 50);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            const colorIndex = Math.floor((i / points) * colors.length);
            const color = colors[colorIndex];
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 2 + amplitude * 4, 0, Math.PI * 2);
            this.ctx.fillStyle = color + 'CC';
            this.ctx.fill();
            
            if (i > 0) {
                const prevAngle = ((i - 1) / points) * Math.PI * 2;
                const prevFreqIndex = Math.floor(((i - 1) / points) * this.audioFeatures.frequencyData.length);
                const prevAmplitude = this.audioFeatures.frequencyData[prevFreqIndex] / 255;
                const prevRadius = baseRadius + (prevAmplitude * 100 * (this.sensitivity / 5)) + (this.beatPulse * 50);
                const prevX = Math.cos(prevAngle) * prevRadius;
                const prevY = Math.sin(prevAngle) * prevRadius;
                
                this.ctx.beginPath();
                this.ctx.moveTo(prevX, prevY);
                this.ctx.lineTo(x, y);
                this.ctx.strokeStyle = color + '80';
                this.ctx.lineWidth = 1 + amplitude * 2;
                this.ctx.stroke();
            }
        }
        
        this.ctx.restore();
    }

    drawParticleSystem() {
        this.updateParticles();
        
        for (const particle of this.particles) {
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color;
            this.ctx.fill();
            
            if (particle.trail) {
                this.ctx.beginPath();
                this.ctx.moveTo(particle.x, particle.y);
                this.ctx.lineTo(particle.prevX, particle.prevY);
                this.ctx.strokeStyle = particle.color.replace('1)', '0.3)');
                this.ctx.lineWidth = particle.size / 2;
                this.ctx.stroke();
            }
        }
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            particle.prevX = particle.x;
            particle.prevY = particle.y;
            
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += particle.gravity;
            particle.life -= particle.decay;
            particle.size *= 0.99;
            
            if (particle.life <= 0 || particle.size < 0.1) {
                this.particles.splice(i, 1);
            }
        }
        
        if (this.audioFeatures) {
            const spawnRate = this.audioFeatures.overall * 10 * (this.sensitivity / 5);
            for (let i = 0; i < spawnRate; i++) {
                this.spawnParticle();
            }
        }
    }

    spawnParticle() {
        const colors = this.colorPalettes[this.colorScheme];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        this.particles.push({
            x: this.width / 2 + (Math.random() - 0.5) * 100,
            y: this.height / 2 + (Math.random() - 0.5) * 100,
            prevX: this.width / 2,
            prevY: this.height / 2,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            gravity: 0.1,
            size: Math.random() * 5 + 2,
            color: color + 'FF',
            life: 1,
            decay: 0.01,
            trail: Math.random() > 0.5
        });
    }

    spawnBeatParticles(intensity) {
        const count = Math.floor(intensity * 20);
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = intensity * 15;
            
            this.particles.push({
                x: this.width / 2,
                y: this.height / 2,
                prevX: this.width / 2,
                prevY: this.height / 2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                gravity: 0.05,
                size: intensity * 8 + 2,
                color: this.colorPalettes[this.colorScheme][Math.floor(Math.random() * this.colorPalettes[this.colorScheme].length)] + 'FF',
                life: 1,
                decay: 0.02,
                trail: true
            });
        }
    }

    drawFractalTree() {
        const centerX = this.width / 2;
        const centerY = this.height;
        const colors = this.colorPalettes[this.colorScheme];
        
        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        
        const bassIntensity = this.audioFeatures ? this.audioFeatures.bass : 0;
        const trebleIntensity = this.audioFeatures ? this.audioFeatures.treble : 0;
        
        this.drawBranch(0, 0, -Math.PI/2, 80 + bassIntensity * 60, 6, colors[0]);
        
        this.ctx.restore();
    }

    drawBranch(x, y, angle, length, depth, color) {
        if (depth === 0 || length < 2) return;
        
        const endX = x + Math.cos(angle) * length;
        const endY = y + Math.sin(angle) * length;
        
        const intensity = this.audioFeatures ? 
            (this.audioFeatures.bass + this.audioFeatures.midrange + this.audioFeatures.treble) / 3 : 0;
        
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        this.ctx.lineTo(endX, endY);
        this.ctx.lineWidth = depth + intensity * 3;
        this.ctx.strokeStyle = color + Math.floor((depth / 6) * 255).toString(16).padStart(2, '0');
        this.ctx.stroke();
        
        if (depth > 1) {
            const colors = this.colorPalettes[this.colorScheme];
            const nextColor = colors[Math.floor(Math.random() * colors.length)];
            
            const angleVariation = (Math.PI / 6) + (intensity * Math.PI / 4);
            const lengthReduction = 0.7 + intensity * 0.2;
            
            this.drawBranch(endX, endY, angle - angleVariation, length * lengthReduction, depth - 1, nextColor);
            this.drawBranch(endX, endY, angle + angleVariation, length * lengthReduction, depth - 1, nextColor);
            
            if (this.beatPulse > 0.7 && Math.random() > 0.7) {
                this.drawBranch(endX, endY, angle + (Math.random() - 0.5) * Math.PI / 2, length * 0.5, depth - 2, nextColor);
            }
        }
    }

    drawIdleAnimation() {
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const colors = this.colorPalettes[this.colorScheme];
        
        for (let i = 0; i < 50; i++) {
            const angle = (i / 50) * Math.PI * 2 + this.time;
            const radius = 100 + Math.sin(this.time * 2 + i) * 30;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, Math.PI * 2);
            this.ctx.fillStyle = colors[i % colors.length] + '80';
            this.ctx.fill();
        }
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.font = '24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Connect Spotify to start visualizing', centerX, centerY - 50);
    }

    interpolateColor(color1, color2, factor) {
        const rgb1 = this.hexToRgb(color1);
        const rgb2 = this.hexToRgb(color2);
        
        const r = Math.round(rgb1.r + factor * (rgb2.r - rgb1.r));
        const g = Math.round(rgb1.g + factor * (rgb2.g - rgb1.g));
        const b = Math.round(rgb1.b + factor * (rgb2.b - rgb1.b));
        
        return `rgb(${r}, ${g}, ${b})`;
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    setVisualizationStyle(style) {
        this.currentStyle = style;
        this.particles = [];
    }

    setColorScheme(scheme) {
        this.colorScheme = scheme;
    }

    setSensitivity(sensitivity) {
        this.sensitivity = sensitivity;
    }

    setPlaybackState(state) {
        this.playbackState = state;
    }

    triggerFractalPulse(intensity) {
        this.fractalPulse = intensity;
        setTimeout(() => {
            this.fractalPulse *= 0.5;
        }, 100);
    }

    drawPsychedelicBackground() {
        if (!this.audioFeatures) return;
        
        const gradient = this.ctx.createRadialGradient(
            this.width/2, this.height/2, 0,
            this.width/2, this.height/2, Math.max(this.width, this.height)/2
        );
        
        const bass = this.audioFeatures.bass;
        const mid = this.audioFeatures.midrange;
        const treble = this.audioFeatures.treble;
        
        gradient.addColorStop(0, `rgba(${bass*255}, ${mid*128}, ${treble*255}, 0.1)`);
        gradient.addColorStop(0.5, `rgba(${treble*255}, ${bass*128}, ${mid*255}, 0.05)`);
        gradient.addColorStop(1, `rgba(${mid*255}, ${treble*128}, ${bass*255}, 0.02)`);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    addVisualEffect(x, y, intensity, color) {
        for (let i = 0; i < intensity * 10; i++) {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 20,
                y: y + (Math.random() - 0.5) * 20,
                prevX: x,
                prevY: y,
                vx: (Math.random() - 0.5) * intensity * 5,
                vy: (Math.random() - 0.5) * intensity * 5,
                gravity: 0.02,
                size: Math.random() * intensity * 5 + 1,
                color: color + 'CC',
                life: 1,
                decay: 0.015,
                trail: true
            });
        }
    }
}