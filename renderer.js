// Procedural Canvas 2D renderer for Petualangan Metamorfosis
class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  resize(width, height, dpr) {
    this.width = width;
    this.height = height;
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  drawScene(state) {
    const { width: w, height: h, ctx } = this;
    ctx.clearRect(0, 0, w, h);

    const theme = state.theme || "meadow";
    const t = state.time || 0;
    const isUnderwater = state.mode === "swim";

    this.drawBackground(theme, t, isUnderwater, state.scrollX || 0);

    if (state.screen === "title") {
      this.drawTitleDiorama(t);
      return;
    }

    // Platforms
    if (state.platforms) {
      state.platforms.forEach((p) => this.drawPlatform(p, theme, t));
    }

    // Collectibles
    if (state.collectibles) {
      state.collectibles.forEach((c) => this.drawCollectible(c, t));
    }

    // Hazards
    if (state.hazards) {
      state.hazards.forEach((hz) => this.drawHazard(hz, t));
    }

    // Player
    if (state.player) {
      this.drawPlayer(state.player, state.levelId, state.stageId, t);
    }

    // Particles
    if (state.particles) {
      state.particles.forEach((pt) => this.drawParticle(pt));
    }

    // Floating Texts
    if (state.popups) {
      state.popups.forEach((pop) => this.drawPopup(pop));
    }

    // Confetti (victory screen)
    if (state.confetti) {
      state.confetti.forEach((cf) => this.drawConfetti(cf));
    }
  }

  drawBackground(theme, t, isUnderwater, scrollX) {
    const { ctx, width: w, height: h } = this;

    if (isUnderwater) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#38bdf8");
      grad.addColorStop(0.18, "#0ea5e9");
      grad.addColorStop(0.7, "#0284c7");
      grad.addColorStop(1, "#0f5278");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Sunbeams piercing water
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const bx = ((i * 260 + Math.sin(t * 0.4 + i) * 35) % (w + 260)) - 130;
        const beamGrad = ctx.createLinearGradient(bx, 0, bx + 90, h * 0.85);
        beamGrad.addColorStop(0, "rgba(255,255,255,0.24)");
        beamGrad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 70, 0);
        ctx.lineTo(bx + 180, h);
        ctx.lineTo(bx + 30, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Surface wave shimmer
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let x = 0; x <= w; x += 24) {
        const y = 34 + Math.sin(x * 0.025 + t * 2.2) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, 0);
      ctx.closePath();
      ctx.fill();

      // Ambient underwater bubbles
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const bx = (i * 113 + Math.sin(t + i) * 20) % w;
        const by = h - ((t * (28 + (i % 4) * 9) + i * 97) % (h + 40));
        const r = 4 + (i % 4) * 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sandy pond bed & swaying seaweed
      const bedY = h - 54;
      ctx.fillStyle = "#c9a86b";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) {
        ctx.lineTo(x, bedY + Math.sin(x * 0.02 + 1) * 8);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 10; i++) {
        const sx = 40 + (i / 9) * (w - 80);
        const sway = Math.sin(t * 1.8 + i * 1.1) * 14;
        ctx.strokeStyle = i % 2 === 0 ? "#16a34a" : "#15803d";
        ctx.lineWidth = 9;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, h - 36);
        ctx.quadraticCurveTo(sx + sway, h - 100, sx + sway * 0.6, h - 155 - (i % 3) * 28);
        ctx.stroke();
      }
      return;
    }

    // Sky gradient by theme
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (theme === "meadow") {
      skyGrad.addColorStop(0, "#5cc8ff");
      skyGrad.addColorStop(0.62, "#c6f0ff");
      skyGrad.addColorStop(1, "#e8fbe1");
    } else if (theme === "pond") {
      skyGrad.addColorStop(0, "#67d8f7");
      skyGrad.addColorStop(0.6, "#cff4fc");
      skyGrad.addColorStop(1, "#d9f99d");
    } else {
      skyGrad.addColorStop(0, "#6ec3ff");
      skyGrad.addColorStop(0.56, "#fef08a");
      skyGrad.addColorStop(1, "#dcfce7");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Sun with rotating soft rays
    const sunX = w * 0.84;
    const sunY = h * 0.16;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(t * 0.12);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.fillStyle = "rgba(255, 224, 92, 0.25)";
      ctx.beginPath();
      ctx.moveTo(-7, -38);
      ctx.lineTo(7, -38);
      ctx.lineTo(0, -76);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = "#ffe066";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(sunX - 7, sunY - 7, 18, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 290 + t * (12 + (i % 3) * 4) - scrollX * 0.1) % (w + 220)) - 110;
      const cy = 62 + (i % 3) * 52;
      this.drawCloud(cx, cy, 0.85 + (i % 2) * 0.28);
    }

    // Distant hills
    const hillBase = h - 72;
    ctx.fillStyle = theme === "grassland" ? "#a3d95d" : theme === "pond" ? "#6ec79d" : "#7cd98e";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 40; x += 40) {
      const y = hillBase - 95 - Math.sin((x + scrollX * 0.18) * 0.0045) * 48 - Math.cos(x * 0.009) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Near hills
    ctx.fillStyle = theme === "grassland" ? "#84cc16" : theme === "pond" ? "#4eb388" : "#56c66d";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 40; x += 40) {
      const y = hillBase - 42 - Math.sin((x + scrollX * 0.35 + 180) * 0.0065) * 26;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Pond water strip in pond theme (non-swim stages)
    if (theme === "pond") {
      const waterY = h - 68;
      const wg = ctx.createLinearGradient(0, waterY, 0, h);
      wg.addColorStop(0, "#22d3ee");
      wg.addColorStop(1, "#0284c7");
      ctx.fillStyle = wg;
      ctx.fillRect(0, waterY, w, h - waterY);
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const rx = ((i * 210 + t * 22) % (w + 100)) - 50;
        const ry = waterY + 18 + (i % 3) * 14;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + 42, ry);
        ctx.stroke();
      }
      // Reeds on sides
      for (let i = 0; i < 4; i++) {
        const rx = i < 2 ? 22 + i * 24 : w - 22 - (i - 2) * 24;
        const sway = Math.sin(t * 1.6 + i) * 6;
        ctx.strokeStyle = "#166534";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(rx, h);
        ctx.quadraticCurveTo(rx + sway, h - 75, rx + sway * 1.2, h - 135 - (i % 2) * 20);
        ctx.stroke();
        ctx.fillStyle = "#7c2d12";
        ctx.beginPath();
        ctx.ellipse(rx + sway * 1.2, h - 132 - (i % 2) * 20, 6, 14, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    // Ground strip (meadow & grassland)
    const groundY = h - 62;
    ctx.fillStyle = theme === "grassland" ? "#65a30d" : "#2eb85c";
    ctx.fillRect(0, groundY, w, 18);
    ctx.fillStyle = theme === "grassland" ? "#a16207" : "#8d5b36";
    ctx.fillRect(0, groundY + 18, w, h - groundY - 18);

    // Decorative grass tufts & flowers
    const step = 76;
    const count = Math.ceil(w / step) + 1;
    for (let i = 0; i < count; i++) {
      const gx = i * step + 18;
      const sway = Math.sin(t * 2 + i * 0.9) * 3;
      ctx.strokeStyle = theme === "grassland" ? "#4d7c0f" : "#1f8f45";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(gx, groundY + 4);
      ctx.lineTo(gx - 6 + sway, groundY - 12);
      ctx.moveTo(gx, groundY + 4);
      ctx.lineTo(gx + 5 + sway, groundY - 16);
      ctx.stroke();

      if (i % 2 === 0 && theme === "meadow") {
        const fx = gx + 18;
        const fy = groundY - 14;
        const colors = ["#fb7185", "#facc15", "#c084fc", "#f97316"];
        ctx.strokeStyle = "#16a34a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(fx, groundY + 4);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        ctx.fillStyle = colors[i % colors.length];
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2 + t * 0.4;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(fx, fy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawCloud(x, y, s) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.arc(28, -8, 30, 0, Math.PI * 2);
    ctx.arc(58, 0, 24, 0, Math.PI * 2);
    ctx.arc(26, 10, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawTitleDiorama(t) {
    const { width: w, height: h } = this;
    // Left fluttering butterfly
    this.drawButterfly(w * 0.14 + Math.sin(t * 1.1) * 26, h * 0.34 + Math.cos(t * 2.1) * 20, 1.35, t, 1);
    // Right fluttering butterfly
    this.drawButterfly(w * 0.86 + Math.cos(t * 0.9) * 24, h * 0.44 + Math.sin(t * 1.8) * 18, 1.1, t + 1.2, -1);
    // Cute caterpillar on ground left
    this.drawCaterpillar(w * 0.16 + Math.sin(t * 0.6) * 35, h - 82, 1.1, t, Math.cos(t * 0.6) >= 0 ? 1 : -1);
    // Cute frog on ground right
    const frogHop = Math.max(0, Math.sin(t * 2.5)) * 28;
    this.drawFrog(w * 0.82, h - 84 - frogHop, 1.15, t, -1, false);
    // Grasshopper hopping slightly left-center
    const ghHop = Math.max(0, Math.sin(t * 2.2 + 1.4)) * 34;
    this.drawGrasshopper(w * 0.28, h - 84 - ghHop, 1.0, t, 1, false);
  }

  drawPlatform(p, theme, t) {
    const { ctx } = this;
    ctx.save();
    if (theme === "pond") {
      // Lily pad platform
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2 + Math.sin(t * 2 + p.x * 0.02) * 2;
      ctx.fillStyle = "rgba(3, 105, 161, 0.28)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, p.w / 2, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#4ade80";
      ctx.strokeStyle = "#166534";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#86efac";
      ctx.beginPath();
      ctx.roundRect(p.x + 10, p.y + 4, p.w - 20, 6, 4);
      ctx.fill();
    } else if (theme === "meadow") {
      // Wooden branch with leafy ends
      ctx.fillStyle = "#9a5b32";
      ctx.strokeStyle = "#5c3317";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.ellipse(p.x + 12, p.y + 2, 14, 7, -0.2, 0, Math.PI * 2);
      ctx.ellipse(p.x + p.w - 12, p.y + 2, 14, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Golden grass ledge
      ctx.fillStyle = "#a16207";
      ctx.strokeStyle = "#5c3d08";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#84cc16";
      ctx.beginPath();
      ctx.roundRect(p.x - 2, p.y - 3, p.w + 4, 11, 7);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCollectible(c, t) {
    const { ctx } = this;
    const bob = Math.sin(t * 4 + c.phase) * 5;
    const x = c.x;
    const y = c.y + bob;
    ctx.save();
    ctx.translate(x, y);

    // Soft glow ring
    ctx.fillStyle = "rgba(255, 245, 160, 0.35)";
    ctx.beginPath();
    ctx.arc(0, 0, c.r + 7 + Math.sin(t * 5 + c.phase) * 2, 0, Math.PI * 2);
    ctx.fill();

    if (c.kind === "dew") {
      ctx.fillStyle = "#38bdf8";
      ctx.strokeStyle = "#0369a1";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.bezierCurveTo(13, -1, 13, 13, 0, 14);
      ctx.bezierCurveTo(-13, 13, -13, -1, 0, -15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(-4, 2, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.kind === "leaf" || c.kind === "grass" || c.kind === "algae") {
      ctx.rotate(Math.sin(t * 3 + c.phase) * 0.25);
      ctx.fillStyle = c.kind === "algae" ? "#22c55e" : "#4ade80";
      ctx.strokeStyle = "#166534";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 9, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, 4);
      ctx.lineTo(10, -4);
      ctx.stroke();
    } else if (c.kind === "sunorb") {
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-4, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.kind === "nectar") {
      // Cheerful blooming flower
      const petalColors = ["#fb7185", "#f472b6", "#facc15", "#c084fc"];
      ctx.fillStyle = petalColors[Math.floor(c.phase) % petalColors.length];
      ctx.strokeStyle = "#881337";
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + t * 0.9;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (c.kind === "bubble") {
      ctx.fillStyle = "rgba(224, 242, 254, 0.72)";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-5, -5, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.kind === "bug") {
      // Tiny cute flying mosquito/insect snack
      const flap = Math.sin(t * 24) * 5;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath();
      ctx.ellipse(-6, -8 + flap * 0.4, 8, 4.5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(6, -8 - flap * 0.4, 8, 4.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(-4, 0, 2, 0, Math.PI * 2);
      ctx.arc(3, 0, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawHazard(hz, t) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(hz.x, hz.y);
    const dir = hz.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);

    if (hz.kind === "ant" || hz.kind === "beetle") {
      ctx.fillStyle = hz.kind === "ant" ? "#dc2626" : "#4338ca";
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 2.5;
      const wiggle = Math.sin(t * 14 + hz.phase) * 3;
      // Legs
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 8, 6);
        ctx.lineTo(i * 10, 16 + (i % 2 === 0 ? wiggle : -wiggle));
        ctx.stroke();
      }
      // Body segments
      ctx.beginPath();
      ctx.arc(-10, 2, 8.5, 0, Math.PI * 2);
      ctx.arc(0, 3, 7, 0, Math.PI * 2);
      ctx.arc(10, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Eye (angry cute brow)
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(13, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(14, -2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, -6);
      ctx.lineTo(16, -4);
      ctx.stroke();
    } else if (hz.kind === "bird") {
      const wing = Math.sin(t * 13 + hz.phase) * 14;
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = "#7f1d1d";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wing
      ctx.fillStyle = "#fca5a5";
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.quadraticCurveTo(-8, -22 + wing, 10, -10 + wing * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Beak
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(18, -3);
      ctx.lineTo(30, 2);
      ctx.lineTo(18, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(11, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(12.5, -4, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (hz.kind === "fish") {
      const wag = Math.sin(t * 12 + hz.phase) * 5;
      ctx.fillStyle = "#fb923c";
      ctx.strokeStyle = "#9a3412";
      ctx.lineWidth = 2.5;
      // Tail
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(-30, -11 + wag);
      ctx.lineTo(-30, 11 + wag);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Body
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Stripes
      ctx.fillStyle = "#fed7aa";
      ctx.fillRect(-4, -10, 5, 20);
      // Eye
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(10, -3, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(11.5, -3, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (hz.kind === "rain") {
      ctx.scale(dir, 1); // keep upright
      ctx.fillStyle = "#3b82f6";
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.bezierCurveTo(12, -2, 12, 14, 0, 14);
      ctx.bezierCurveTo(-12, 14, -12, -2, 0, -16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#93c5fd";
      ctx.beginPath();
      ctx.arc(-4, 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (hz.kind === "spider") {
      ctx.scale(dir, 1);
      // Web string upward
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, -240);
      ctx.stroke();
      ctx.fillStyle = "#312e81";
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-10, i * 4);
        ctx.lineTo(-22, i * 8 + 4);
        ctx.moveTo(10, i * 4);
        ctx.lineTo(22, i * 8 + 4);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(-4, -1, 2.8, 0, Math.PI * 2);
      ctx.arc(4, -1, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawPlayer(p, levelId, stageId, t) {
    const { ctx } = this;
    if (p.invuln > 0 && Math.floor(t * 16) % 2 === 0) return;

    ctx.save();
    // Shield aura for pupa or active shield
    if (p.shieldTimer > 0) {
      const grad = ctx.createRadialGradient(p.x, p.y, 12, p.x, p.y, p.r + 24);
      grad.addColorStop(0, "rgba(254, 240, 138, 0.25)");
      grad.addColorStop(0.8, "rgba(250, 204, 21, 0.65)");
      grad.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 18, 0, Math.PI * 2);
      ctx.stroke();
    }

    const dir = p.facing >= 0 ? 1 : -1;
    const scaleX = p.squashX || 1;
    const scaleY = p.squashY || 1;

    ctx.translate(p.x, p.y);
    ctx.scale(scaleX, scaleY);

    if (levelId === "butterfly") {
      if (stageId === "egg") this.drawEgg(0, 0, 1, t, "#fef9c3", "#fde047", dir);
      else if (stageId === "larva") this.drawCaterpillar(0, 0, 1, t, dir);
      else if (stageId === "pupa") this.drawPupa(0, 0, 1, t);
      else this.drawButterfly(0, 0, 1.05, t, dir);
    } else if (levelId === "frog") {
      if (stageId === "egg") this.drawFrogEgg(0, 0, 1, t);
      else if (stageId === "tadpole") this.drawTadpole(0, 0, 1, t, dir);
      else if (stageId === "froglet") this.drawFrog(0, 0, 0.92, t, dir, true);
      else this.drawFrog(0, 0, 1.08, t, dir, false);
    } else {
      if (stageId === "egg") this.drawEgg(0, 0, 1, t, "#ecfccb", "#bef264", dir);
      else if (stageId === "nymph") this.drawGrasshopper(0, 0, 0.92, t, dir, false);
      else this.drawGrasshopper(0, 0, 1.06, t, dir, true);
    }

    ctx.restore();
  }

  drawEgg(x, y, s, t, fill, spot, dir) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * dir, s);
    ctx.rotate(Math.sin(t * 5) * 0.12);
    ctx.fillStyle = fill;
    ctx.strokeStyle = "#5c4033";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute spots
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(-6, -8, 4.5, 0, Math.PI * 2);
    ctx.arc(8, 10, 4, 0, Math.PI * 2);
    ctx.fill();
    // Happy eyes
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(2, 0, 2.7, 0, Math.PI * 2);
    ctx.arc(10, 0, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(6, 4, 3.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  drawFrogEgg(x, y, s, t) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Jelly halo
    ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 23 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Inner dark embryo
    ctx.fillStyle = "#1f2937";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    // Friendly eyes
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-4, -2, 3, 0, Math.PI * 2);
    ctx.arc(4, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(-3.5, -2, 1.4, 0, Math.PI * 2);
    ctx.arc(4.5, -2, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawCaterpillar(x, y, s, t, dir) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * dir, s);
    // Body segments
    const colors = ["#22c55e", "#4ade80", "#22c55e", "#86efac"];
    for (let i = 0; i < 4; i++) {
      const sx = -24 + i * 13;
      const sy = Math.sin(t * 9 + i * 1.2) * 2.5 + 4;
      ctx.fillStyle = colors[i];
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, i === 3 ? 13 : 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Cute head face on segment 3
    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(14, -7);
    ctx.lineTo(12, -16);
    ctx.moveTo(20, -6);
    ctx.lineTo(24, -15);
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(12, -16, 3, 0, Math.PI * 2);
    ctx.arc(24, -15, 3, 0, Math.PI * 2);
    ctx.fill();
    // Eyes & smile
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(17, 1, 3.8, 0, Math.PI * 2);
    ctx.arc(24, 1, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(18, 1, 1.9, 0, Math.PI * 2);
    ctx.arc(25, 1, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(20, 6, 3.5, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();
  }

  drawPupa(x, y, s, t) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.rotate(Math.sin(t * 3.2) * 0.08);
    // Twig line hanging above
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, -56);
    ctx.stroke();
    // Chrysalis body
    ctx.fillStyle = "#a3e635";
    ctx.strokeStyle = "#3f6212";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Golden silk bands
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.quadraticCurveTo(0, -1, 16, -6);
    ctx.moveTo(-17, 6);
    ctx.quadraticCurveTo(0, 11, 17, 6);
    ctx.stroke();
    // Sleepy happy eyes
    ctx.strokeStyle = "#365314";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-6, -2, 3.5, 0, Math.PI);
    ctx.arc(6, -2, 3.5, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  drawButterfly(x, y, s, t, dir) {
    const { ctx } = this;
    const flap = Math.sin(t * 14) * 0.55;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * dir, s);

    // Back wing
    ctx.save();
    ctx.scale(1, 0.72 + flap * 0.45);
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-14, -10, 18, 13, -0.45, 0, Math.PI * 2);
    ctx.ellipse(-12, 8, 13, 10, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(-18, -11, 5.5, 0, Math.PI * 2);
    ctx.arc(-14, 9, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Front wing (slightly brighter)
    ctx.save();
    ctx.scale(1, 0.78 + flap * 0.38);
    ctx.fillStyle = "#fb923c";
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(2, -13, 18, 12, -0.25, 0, Math.PI * 2);
    ctx.ellipse(3, 8, 13, 10, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(4, -14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Body
    ctx.fillStyle = "#3f2e21";
    ctx.beginPath();
    ctx.ellipse(0, 2, 6, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(4, -12, 7.5, 0, Math.PI * 2);
    ctx.fill();
    // Antennae
    ctx.strokeStyle = "#3f2e21";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(4, -18);
    ctx.quadraticCurveTo(10, -28, 16, -26);
    ctx.moveTo(2, -18);
    ctx.quadraticCurveTo(-2, -28, -6, -27);
    ctx.stroke();
    // Cute eye
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(7, -13, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(8, -13, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawTadpole(x, y, s, t, dir) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * dir, s);
    const wag = Math.sin(t * 16) * 8;
    // Wiggling tail
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.quadraticCurveTo(-26, wag, -36, wag * 0.6);
    ctx.quadraticCurveTo(-24, wag + 8, -10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Head/body
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.ellipse(2, 0, 16, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Belly highlight
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.ellipse(2, 5, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(10, -4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(11.5, -4, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawFrog(x, y, s, t, dir, withTail) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * dir, s);
    if (withTail) {
      const wag = Math.sin(t * 10) * 4;
      ctx.fillStyle = "#16a34a";
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-16, 6);
      ctx.quadraticCurveTo(-30, 6 + wag, -38, 12 + wag);
      ctx.quadraticCurveTo(-26, 15, -14, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Back leg
    ctx.fillStyle = "#16a34a";
    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-12, 12, 12, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.ellipse(0, 4, 21, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Belly
    ctx.fillStyle = "#dcfce7";
    ctx.beginPath();
    ctx.ellipse(4, 10, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bulging cute eyes
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(-6, -12, 9, 0, Math.PI * 2);
    ctx.arc(10, -12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-6, -12, 6, 0, Math.PI * 2);
    ctx.arc(10, -12, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-4.5, -12, 2.8, 0, Math.PI * 2);
    ctx.arc(11.5, -12, 2.8, 0, Math.PI * 2);
    ctx.fill();
    // Smile & cheeks
    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.arc(-6, 3, 3.2, 0, Math.PI * 2);
    ctx.arc(14, 3, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(4, 1, 7, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore();
  }

  drawGrasshopper(x, y, s, t, dir, withWings) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * dir, s);
    ctx.strokeStyle = "#365314";
    ctx.lineWidth = 3;

    // Strong jumping back leg
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(-16, -14);
    ctx.lineTo(-24, 18);
    ctx.stroke();

    // Wings for adult
    if (withWings) {
      const flutter = Math.sin(t * 14) * 0.14;
      ctx.save();
      ctx.rotate(-0.22 + flutter);
      ctx.fillStyle = "rgba(217, 249, 157, 0.88)";
      ctx.beginPath();
      ctx.ellipse(-6, -8, 22, 8, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Body
    ctx.fillStyle = "#84cc16";
    ctx.beginPath();
    ctx.ellipse(-4, 4, 20, 10, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Head
    ctx.fillStyle = "#a3e635";
    ctx.beginPath();
    ctx.arc(15, -3, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Antennae
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(16, -12);
    ctx.quadraticCurveTo(22, -24, 30, -22);
    ctx.moveTo(12, -12);
    ctx.quadraticCurveTo(10, -24, 16, -26);
    ctx.stroke();
    // Eye & smile
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(18, -5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(19.5, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(19, 2, 3.5, 0.2, Math.PI - 0.3);
    ctx.stroke();
    ctx.restore();
  }

  drawParticle(pt) {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPopup(pop) {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
    ctx.font = "900 20px Fredoka, Nunito, Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }

  drawConfetti(cf) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(cf.x, cf.y);
    ctx.rotate(cf.rot);
    ctx.fillStyle = cf.color;
    ctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
    ctx.restore();
  }
}

window.GameRenderer = GameRenderer;
