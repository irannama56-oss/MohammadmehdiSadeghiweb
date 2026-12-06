/**
 * FITPRO BIOMECHANICS 2D KINEMATICS ENGINE
 * Renders consistent, high-tech athletic exercise animations on HTML5 Canvas (Dark & Light theme aware).
 */

class ExerciseAnimator {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.animationFrameId = null;
    this.time = 0;
    this.isPlaying = true;
    this.exerciseType = 'pushup';
    this.isModal = canvas.id === 'exercise-canvas';
    this.theme = null;
    
    this.initCanvasSize();
  }

  isLightMode() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  getThemeColors() {
    const isLight = this.isLightMode();
    if (isLight) {
      return {
        bgGradStart: '#ffffff',
        bgGradEnd: '#f1f5f9',
        gridColor: 'rgba(0, 0, 0, 0.04)',
        groundColor: 'rgba(16, 185, 129, 0.5)',
        groundGlow: 'rgba(16, 185, 129, 0.1)',
        bodyColor: '#1e293b',
        torsoColor: '#0284c7',
        limbColor: '#64748b',
        jointColor: '#059669',
        jointGlow: 'rgba(5, 150, 105, 0.4)',
        accentColor: '#d97706',
        accentGlow: 'rgba(217, 119, 6, 0.3)',
        muscleTensionColor: '#e11d48'
      };
    } else {
      return {
        bgGradStart: '#151f32',
        bgGradEnd: '#080b12',
        gridColor: 'rgba(255, 255, 255, 0.04)',
        groundColor: 'rgba(16, 185, 129, 0.4)',
        groundGlow: 'rgba(16, 185, 129, 0.15)',
        bodyColor: '#f8fafc',
        torsoColor: '#38bdf8',
        limbColor: '#94a3b8',
        jointColor: '#10b981',
        jointGlow: 'rgba(16, 185, 129, 0.6)',
        accentColor: '#f59e0b',
        accentGlow: 'rgba(245, 158, 11, 0.5)',
        muscleTensionColor: '#f43f5e'
      };
    }
  }

  initCanvasSize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width || this.canvas.clientWidth || 480;
    this.height = rect.height || this.canvas.clientHeight || 300;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setExercise(type) {
    this.exerciseType = type || 'pushup';
    this.time = 0;
    if (!this.animationFrameId && this.isPlaying) {
      this.start();
    }
  }

  start() {
    this.isPlaying = true;
    let lastTime = performance.now();
    const speed = 0.016; // Calm, standard athletic educational tempo

    const loop = (currentTime) => {
      if (!this.isPlaying) return;
      
      const now = currentTime || performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      this.render();
      this.time += dt * (speed * 60);

      this.animationFrameId = requestAnimationFrame(loop);
    };

    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    this.animationFrameId = requestAnimationFrame(loop);
  }

  stop() {
    this.isPlaying = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  drawStage() {
    const { ctx, width, height } = this;
    const theme = this.theme || this.getThemeColors();
    
    // Background gradient
    const grad = ctx.createRadialGradient(width/2, height/2, 20, width/2, height/2, width*0.7);
    grad.addColorStop(0, theme.bgGradStart);
    grad.addColorStop(1, theme.bgGradEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Grid pattern
    ctx.strokeStyle = theme.gridColor;
    ctx.lineWidth = 1;
    const gridSize = 32;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Ground Floor line
    const floorY = height * 0.82;
    const floorGrad = ctx.createLinearGradient(width*0.1, floorY, width*0.9, floorY);
    floorGrad.addColorStop(0, 'transparent');
    floorGrad.addColorStop(0.3, theme.groundColor);
    floorGrad.addColorStop(0.5, theme.jointColor);
    floorGrad.addColorStop(0.7, theme.groundColor);
    floorGrad.addColorStop(1, 'transparent');

    ctx.strokeStyle = floorGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.05, floorY);
    ctx.lineTo(width * 0.95, floorY);
    ctx.stroke();

    ctx.fillStyle = theme.groundGlow;
    ctx.fillRect(width * 0.1, floorY, width * 0.8, 12);
  }

  drawLimb(x1, y1, x2, y2, width = 7, color = null) {
    const { ctx } = this;
    const theme = this.theme || this.getThemeColors();
    ctx.save();
    ctx.strokeStyle = color || theme.limbColor;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  drawJoint(x, y, radius = 5, color = null, glowColor = null) {
    const { ctx, isModal } = this;
    const theme = this.theme || this.getThemeColors();
    ctx.save();
    if (isModal) {
      ctx.shadowColor = glowColor || theme.jointGlow;
      ctx.shadowBlur = 10;
    } else {
      ctx.fillStyle = glowColor || theme.jointGlow;
      ctx.beginPath();
      ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = color || theme.jointColor;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawHead(x, y, radius = 13, color = null) {
    const { ctx, isModal } = this;
    const theme = this.theme || this.getThemeColors();
    ctx.save();
    if (isModal) {
      ctx.shadowColor = theme.jointGlow;
      ctx.shadowBlur = 10;
    } else {
      ctx.fillStyle = theme.jointGlow;
      ctx.beginPath();
      ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = color || theme.bodyColor;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = theme.torsoColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x + 3, y - 2, radius * 0.6, 0.1, Math.PI * 0.4);
    ctx.stroke();
    ctx.restore();
  }

  drawMusclePulse(x, y, color = null) {
    const { ctx, time, isModal } = this;
    const theme = this.theme || this.getThemeColors();
    const pulseColor = color || theme.muscleTensionColor;
    const pulseSize = 6 + Math.sin(time * 6) * 3;
    ctx.save();
    if (isModal) {
      ctx.shadowColor = pulseColor;
      ctx.shadowBlur = 15;
    } else {
      ctx.fillStyle = pulseColor;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(x, y, pulseSize + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = pulseColor;
    ctx.beginPath();
    ctx.arc(x, y, pulseSize, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = pulseColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = Math.max(0, 0.5 - (pulseSize - 6) / 6);
    ctx.beginPath();
    ctx.arc(x, y, pulseSize + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  render() {
    this.theme = this.getThemeColors();
    this.drawStage();
    const type = this.exerciseType;

    switch (type) {
      case 'pushup':
      case 'diamondpushup':
        this.renderPushup(type === 'diamondpushup');
        break;
      case 'pikepushup':
        this.renderPikePushup();
        break;
      case 'plank':
        this.renderPlank();
        break;
      case 'sideplank':
        this.renderSidePlank();
        break;
      case 'commandoplank':
        this.renderCommandoPlank();
        break;
      case 'squat':
        this.renderSquat();
        break;
      case 'jumpsquat':
        this.renderJumpSquat();
        break;
      case 'jumpingjacks':
        this.renderJumpingJacks();
        break;
      case 'lunge':
        this.renderLunge();
        break;
      case 'jumpinglunge':
        this.renderJumpingLunge();
        break;
      case 'mountainclimber':
        this.renderMountainClimber();
        break;
      case 'crunch':
      case 'bicyclecrunch':
        this.renderCrunch(type === 'bicyclecrunch');
        break;
      case 'legraises':
        this.renderLegRaises();
        break;
      case 'russiantwist':
        this.renderRussianTwist();
        break;
      case 'burpee':
        this.renderBurpee();
        break;
      case 'glutebridge':
      case 'singlelegbridge':
        this.renderGluteBridge(type === 'singlelegbridge');
        break;
      case 'wallsit':
        this.renderWallSit();
        break;
      case 'calfraises':
        this.renderCalfRaises();
        break;
      case 'superman':
        this.renderSuperman();
        break;
      case 'dips':
        this.renderDips();
        break;
      case 'highknees':
        this.renderHighKnees();
        break;
      case 'inchworm':
        this.renderInchworm();
        break;
      default:
        this.renderPushup();
    }
  }

  /* 1. Push-up & Diamond Push-up */
  renderPushup(isDiamond = false) {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.2) + 1) / 2;

    const handX = width * 0.35;
    const handY = floorY - 5;
    const footX = width * 0.78;
    const footY = floorY - 5;

    const shoulderX = width * 0.38;
    const shoulderY = floorY - 60 + t * 42;
    const headX = shoulderX - 26;
    const headY = shoulderY - 8;

    const hipX = width * 0.60;
    const hipY = floorY - 52 + t * 36;

    const elbowX = (handX + shoulderX) / 2 - (isDiamond ? 10 : 22) * t;
    const elbowY = (handY + shoulderY) / 2 + 10 * (1 - t);

    this.drawLimb(hipX, hipY, footX, footY, 8, theme.limbColor);
    this.drawJoint(footX, footY, 4);

    this.drawLimb(shoulderX, shoulderY, hipX, hipY, 12, theme.torsoColor);
    this.drawJoint(hipX, hipY, 6);

    this.drawLimb(shoulderX, shoulderY, elbowX, elbowY, 8, isDiamond ? theme.accentColor : theme.torsoColor);
    this.drawJoint(elbowX, elbowY, 5);
    this.drawLimb(elbowX, elbowY, handX, handY, 7, theme.limbColor);
    this.drawJoint(handX, handY, 5);

    this.drawHead(headX, headY, 14);
    this.drawJoint(shoulderX, shoulderY, 6);

    if (t > 0.6) {
      this.drawMusclePulse(shoulderX + 5, shoulderY + 8, isDiamond ? theme.accentColor : theme.muscleTensionColor);
    }
  }

  /* 2. Pike Push-up */
  renderPikePushup() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.2) + 1) / 2;

    const handX = width * 0.36;
    const handY = floorY - 5;
    const footX = width * 0.68;
    const footY = floorY - 5;

    const hipX = width * 0.52;
    const hipY = floorY - 110 + t * 20;

    const shoulderX = handX + 10 - t * 15;
    const shoulderY = floorY - 65 + t * 45;
    const headX = shoulderX - 18;
    const headY = shoulderY + 8;

    this.drawLimb(footX, footY, hipX, hipY, 9, theme.limbColor);
    this.drawJoint(footX, footY, 4);
    this.drawJoint(hipX, hipY, 7);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    const elbowX = (handX + shoulderX)/2 - 18 * t;
    const elbowY = (handY + shoulderY)/2;
    this.drawLimb(shoulderX, shoulderY, elbowX, elbowY, 8, theme.accentColor);
    this.drawLimb(elbowX, elbowY, handX, handY, 7, theme.limbColor);
    this.drawJoint(elbowX, elbowY, 5);
    this.drawJoint(handX, handY, 4);

    this.drawHead(headX, headY, 14);

    if (t > 0.5) {
      this.drawMusclePulse(shoulderX, shoulderY - 4, theme.accentColor);
    }
  }

  /* 3. Forearm Plank */
  renderPlank() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const microT = Math.sin(time * 3) * 2;

    const elbowX = width * 0.35;
    const elbowY = floorY - 5;
    const handX = width * 0.28;
    const handY = floorY - 5;
    const footX = width * 0.78;
    const footY = floorY - 5;

    const shoulderX = width * 0.35;
    const shoulderY = floorY - 45 + microT;
    const headX = shoulderX - 25;
    const headY = shoulderY + 4;

    const hipX = width * 0.58;
    const hipY = floorY - 44 + microT;

    this.drawLimb(elbowX, elbowY, handX, handY, 7, theme.limbColor);
    this.drawJoint(handX, handY, 4);

    this.drawLimb(shoulderX, shoulderY, elbowX, elbowY, 8, theme.torsoColor);
    this.drawJoint(elbowX, elbowY, 5);

    this.drawLimb(hipX, hipY, footX, footY, 8, theme.limbColor);
    this.drawJoint(footX, footY, 5);

    this.drawLimb(shoulderX, shoulderY, hipX, hipY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);
    this.drawJoint(hipX, hipY, 6);

    this.drawHead(headX, headY, 14);
    this.drawMusclePulse(width * 0.46, floorY - 46 + microT, theme.jointColor);
  }

  /* 4. Side Plank */
  renderSidePlank() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const sway = Math.sin(time * 2.5) * 3;

    const elbowX = width * 0.42;
    const elbowY = floorY - 5;
    const footX = width * 0.75;
    const footY = floorY - 5;

    const shoulderX = width * 0.42;
    const shoulderY = floorY - 60 + sway;
    const hipX = width * 0.58;
    const hipY = floorY - 50 + sway;
    const headX = shoulderX - 18;
    const headY = shoulderY - 14;

    const topHandX = shoulderX + 5;
    const topHandY = shoulderY - 45;
    this.drawLimb(shoulderX, shoulderY, topHandX, topHandY, 7, theme.torsoColor);
    this.drawJoint(topHandX, topHandY, 4);

    this.drawLimb(shoulderX, shoulderY, elbowX, elbowY, 8, theme.torsoColor);
    this.drawJoint(elbowX, elbowY, 5);

    this.drawLimb(hipX, hipY, footX, footY, 9, theme.limbColor);
    this.drawJoint(footX, footY, 5);

    this.drawLimb(shoulderX, shoulderY, hipX, hipY, 13, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);
    this.drawJoint(hipX, hipY, 6);

    this.drawHead(headX, headY, 14);
    this.drawMusclePulse(hipX - 14, hipY + 8, theme.accentColor);
  }

  /* 5. Commando Plank */
  renderCommandoPlank() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.5) + 1) / 2; // Up and down

    const footX = width * 0.78;
    const footY = floorY - 5;
    const armX = width * 0.35;

    const shoulderY = floorY - 45 - t * 25;
    const hipY = floorY - 44 - t * 18;

    this.drawLimb(width * 0.58, hipY, footX, footY, 8, theme.limbColor);
    this.drawJoint(footX, footY, 4);

    this.drawLimb(armX, shoulderY, width * 0.58, hipY, 12, theme.torsoColor);
    this.drawJoint(width * 0.58, hipY, 6);
    this.drawJoint(armX, shoulderY, 6);

    this.drawLimb(armX, shoulderY, armX, floorY - 5, 8, theme.torsoColor);
    this.drawJoint(armX, floorY - 5, 5);

    this.drawHead(armX - 22, shoulderY - 6, 14);
    this.drawMusclePulse(width * 0.46, hipY + 4, theme.jointColor);
  }

  /* 6. Air Squat */
  renderSquat() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2) + 1) / 2;

    const footX = width * 0.5;
    const footY = floorY - 5;

    const kneeX = footX - 15 * t;
    const kneeY = floorY - 60 + 25 * t;

    const hipX = footX + 28 * t;
    const hipY = floorY - 120 + 72 * t;

    const shoulderX = hipX - 25 * t;
    const shoulderY = hipY - 60 + 10 * t;

    const headX = shoulderX;
    const headY = shoulderY - 22;

    const armEndX = shoulderX - 45 - 20 * t;
    const armEndY = shoulderY + 5 - 15 * t;

    this.drawLimb(footX, footY, kneeX, kneeY, 9, theme.limbColor);
    this.drawJoint(footX, footY, 5);

    this.drawLimb(kneeX, kneeY, hipX, hipY, 11, theme.torsoColor);
    this.drawJoint(kneeX, kneeY, 6);
    this.drawJoint(hipX, hipY, 7);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 13, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    this.drawLimb(shoulderX, shoulderY, armEndX, armEndY, 7, theme.limbColor);
    this.drawJoint(armEndX, armEndY, 4);

    this.drawHead(headX, headY, 14);

    if (t > 0.6) {
      this.drawMusclePulse((kneeX + hipX)/2, (kneeY + hipY)/2 - 5, theme.muscleTensionColor);
    }
  }

  /* 7. Jump Squat */
  renderJumpSquat() {
    const { width, height, time } = this;
    const theme = this.theme || this.getThemeColors();
    const floorY = height * 0.82;
    const cycle = (time * 1.8) % (Math.PI * 2);
    const isJumping = Math.sin(cycle) > 0.15;
    const jumpY = isJumping ? Math.sin(cycle) * 48 : 0;
    const squatDepth = isJumping ? 0 : Math.max(0, -Math.sin(cycle));

    const footX = width * 0.48;
    const footY = floorY - 5 - jumpY;

    // Squat: knees flex forward, hips back; Air: legs straight down
    const kneeX = isJumping ? footX : footX - 18 * squatDepth;
    const kneeY = isJumping ? footY - 45 : floorY - 55 + 24 * squatDepth;

    const hipX = isJumping ? footX : footX + 24 * squatDepth;
    const hipY = isJumping ? footY - 95 : floorY - 110 + 60 * squatDepth;

    const shoulderX = isJumping ? hipX : hipX - 20 * squatDepth;
    const shoulderY = hipY - 55 + (isJumping ? 0 : 8 * squatDepth);
    const headX = shoulderX;
    const headY = shoulderY - 22;

    this.drawLimb(footX, footY, kneeX, kneeY, 9, theme.limbColor);
    this.drawLimb(kneeX, kneeY, hipX, hipY, 11, theme.torsoColor);
    this.drawJoint(footX, footY, 5);
    this.drawJoint(kneeX, kneeY, 6);
    this.drawJoint(hipX, hipY, 7);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 13, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    // Arms: swing back in bottom squat, reach up in air
    const handX = isJumping ? shoulderX - 15 : shoulderX - 45 - 15 * squatDepth;
    const handY = isJumping ? shoulderY - 38 : shoulderY + 8 - 12 * squatDepth;
    this.drawLimb(shoulderX, shoulderY, handX, handY, 7, theme.limbColor);
    this.drawJoint(handX, handY, 4);

    this.drawHead(headX, headY, 14);

    if (isJumping) {
      this.drawMusclePulse(hipX, hipY + 12, theme.accentColor);
    } else if (squatDepth > 0.5) {
      this.drawMusclePulse((kneeX + hipX)/2, (kneeY + hipY)/2 - 5, theme.muscleTensionColor);
    }
  }

  /* 8. Jumping Jacks */
  renderJumpingJacks() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 4) + 1) / 2;

    const jumpBounce = Math.abs(Math.sin(time * 4)) * 22;
    const centerX = width * 0.5;
    const hipY = floorY - 105 - jumpBounce;
    const shoulderY = hipY - 50;
    const headY = shoulderY - 22;

    const legSpread = 15 + t * 45;
    const armAngle = t * Math.PI * 0.85;

    const leftFootX = centerX - legSpread;
    const rightFootX = centerX + legSpread;
    const footY = floorY - 5 - jumpBounce;

    this.drawLimb(centerX, hipY, leftFootX, footY, 8, theme.limbColor);
    this.drawLimb(centerX, hipY, rightFootX, footY, 8, theme.limbColor);
    this.drawJoint(leftFootX, footY, 5);
    this.drawJoint(rightFootX, footY, 5);
    this.drawJoint(centerX, hipY, 7);

    this.drawLimb(centerX, hipY, centerX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(centerX, shoulderY, 6);

    const armLen = 50;
    const leftHandX = centerX - Math.cos(armAngle - 0.4) * armLen;
    const leftHandY = shoulderY - Math.sin(armAngle - 0.4) * armLen + (1 - t) * 35;
    const rightHandX = centerX + Math.cos(armAngle - 0.4) * armLen;
    const rightHandY = shoulderY - Math.sin(armAngle - 0.4) * armLen + (1 - t) * 35;

    this.drawLimb(centerX, shoulderY, leftHandX, leftHandY, 7, theme.limbColor);
    this.drawLimb(centerX, shoulderY, rightHandX, rightHandY, 7, theme.limbColor);
    this.drawJoint(leftHandX, leftHandY, 4);
    this.drawJoint(rightHandX, rightHandY, 4);

    this.drawHead(centerX, headY, 14);

    if (jumpBounce > 10) {
      this.drawMusclePulse(centerX, shoulderY - 5, theme.accentColor);
    }
  }

  /* 9. Forward Lunge */
  renderLunge() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.2) + 1) / 2;

    const centerX = width * 0.48;
    const frontFootX = centerX - 48;
    const frontFootY = floorY - 5;
    const backFootX = centerX + 55;
    const backFootY = floorY - 5;

    const frontKneeX = frontFootX + 2;
    const frontKneeY = floorY - 55 + 32 * t;

    const backKneeX = backFootX - 18;
    const backKneeY = floorY - 50 + 42 * t;

    const hipX = centerX;
    const hipY = floorY - 110 + 48 * t;

    const shoulderX = centerX;
    const shoulderY = hipY - 55;
    const headX = centerX;
    const headY = shoulderY - 22;

    this.drawLimb(backFootX, backFootY, backKneeX, backKneeY, 8, theme.limbColor);
    this.drawLimb(backKneeX, backKneeY, hipX, hipY, 9, theme.limbColor);
    this.drawJoint(backFootX, backFootY, 4);
    this.drawJoint(backKneeX, backKneeY, 5);

    this.drawLimb(frontFootX, frontFootY, frontKneeX, frontKneeY, 9, theme.limbColor);
    this.drawLimb(frontKneeX, frontKneeY, hipX, hipY, 10, theme.torsoColor);
    this.drawJoint(frontFootX, frontFootY, 5);
    this.drawJoint(frontKneeX, frontKneeY, 6);
    this.drawJoint(hipX, hipY, 7);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    this.drawLimb(shoulderX, shoulderY, hipX - 12, hipY - 10, 6, theme.limbColor);
    this.drawHead(headX, headY, 14);

    if (t > 0.6) {
      this.drawMusclePulse(frontKneeX + 15, frontKneeY - 15, theme.muscleTensionColor);
    }
  }

  /* 10. Jumping Lunge */
  renderJumpingLunge() {
    const { width, height, time } = this;
    const theme = this.theme || this.getThemeColors();
    const floorY = height * 0.82;
    const cycle = Math.sin(time * 2.2); // Alternates between -1 and 1
    const depth = Math.abs(cycle); // 1 = deep lunge, 0 = airborne scissor switch
    const hop = Math.max(0, 1 - depth * 1.6) * 32;

    const centerX = width * 0.5;
    const hipY = floorY - 105 + 46 * depth - hop;
    const shoulderY = hipY - 55;
    const headY = shoulderY - 22;

    const dir = cycle >= 0 ? 1 : -1;
    const frontFootX = centerX - 44 * dir;
    const frontFootY = floorY - 5 - hop * 0.4;
    const backFootX = centerX + 48 * dir;
    const backFootY = floorY - 5 - hop * 0.4;

    const frontKneeX = frontFootX + 4 * dir;
    const frontKneeY = floorY - 52 + 30 * depth - hop;

    const backKneeX = backFootX - 16 * dir;
    const backKneeY = floorY - 46 + 40 * depth - hop;

    // Back leg
    this.drawLimb(backFootX, backFootY, backKneeX, backKneeY, 8, theme.limbColor);
    this.drawLimb(backKneeX, backKneeY, centerX, hipY, 9, theme.limbColor);
    this.drawJoint(backFootX, backFootY, 4);
    this.drawJoint(backKneeX, backKneeY, 5);

    // Front leg
    this.drawLimb(frontFootX, frontFootY, frontKneeX, frontKneeY, 9, theme.limbColor);
    this.drawLimb(frontKneeX, frontKneeY, centerX, hipY, 10, theme.torsoColor);
    this.drawJoint(frontFootX, frontFootY, 5);
    this.drawJoint(frontKneeX, frontKneeY, 6);
    this.drawJoint(centerX, hipY, 7);

    // Torso & Head
    this.drawLimb(centerX, hipY, centerX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(centerX, shoulderY, 6);
    this.drawHead(centerX, headY, 14);

    // Running arm swing
    const arm1X = centerX + 20 * dir;
    const arm1Y = shoulderY + 20;
    const arm2X = centerX - 20 * dir;
    const arm2Y = shoulderY + (hop > 5 ? -15 : 20);
    this.drawLimb(centerX, shoulderY, arm1X, arm1Y, 6, theme.limbColor);
    this.drawLimb(centerX, shoulderY, arm2X, arm2Y, 6, theme.limbColor);

    if (hop > 10) {
      this.drawMusclePulse(centerX, hipY, theme.accentColor);
    } else if (depth > 0.6) {
      this.drawMusclePulse(frontKneeX + 12 * dir, frontKneeY - 12, theme.muscleTensionColor);
    }
  }

  /* 11. Mountain Climbers */
  renderMountainClimber() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const cycle = Math.sin(time * 5);

    const handX = width * 0.35;
    const handY = floorY - 5;
    const shoulderX = width * 0.36;
    const shoulderY = floorY - 52;
    const hipX = width * 0.58;
    const hipY = floorY - 48;
    const headX = shoulderX - 25;
    const headY = shoulderY - 4;

    this.drawLimb(shoulderX, shoulderY, handX, handY, 8, theme.limbColor);
    this.drawJoint(handX, handY, 5);

    const leg1Ext = Math.max(0, cycle);
    const leg2Ext = Math.max(0, -cycle);

    const knee1X = hipX - 35 * (1 - leg1Ext);
    const knee1Y = floorY - 35 + 15 * leg1Ext;
    const foot1X = width * 0.78 - 45 * (1 - leg1Ext);
    const foot1Y = floorY - 5 - 10 * (1 - leg1Ext);

    const knee2X = hipX - 35 * (1 - leg2Ext);
    const knee2Y = floorY - 35 + 15 * leg2Ext;
    const foot2X = width * 0.78 - 45 * (1 - leg2Ext);
    const foot2Y = floorY - 5 - 10 * (1 - leg2Ext);

    this.drawLimb(hipX, hipY, knee1X, knee1Y, 8, theme.limbColor);
    this.drawLimb(knee1X, knee1Y, foot1X, foot1Y, 7, theme.limbColor);
    this.drawJoint(foot1X, foot1Y, 4);

    this.drawLimb(hipX, hipY, knee2X, knee2Y, 9, theme.torsoColor);
    this.drawLimb(knee2X, knee2Y, foot2X, foot2Y, 8, theme.torsoColor);
    this.drawJoint(foot2X, foot2Y, 4);

    this.drawLimb(shoulderX, shoulderY, hipX, hipY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);
    this.drawJoint(hipX, hipY, 6);

    this.drawHead(headX, headY, 14);
    this.drawMusclePulse(hipX - 15, hipY + 5, theme.accentColor);
  }

  /* 12. Crunches & Bicycle Crunches */
  renderCrunch(isBicycle = false) {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.5) + 1) / 2;

    const hipX = width * 0.48;
    const hipY = floorY - 14;

    let kneeX = width * 0.62;
    let kneeY = floorY - 55;
    let footX = width * 0.72;
    let footY = floorY - 5;

    if (isBicycle) {
      const alt = Math.sin(time * 3);
      kneeX += alt * 25;
      footX += alt * 35;
      kneeY -= Math.abs(alt) * 15;
    }

    this.drawLimb(hipX, hipY, kneeX, kneeY, 9, theme.limbColor);
    this.drawLimb(kneeX, kneeY, footX, footY, 8, theme.limbColor);
    this.drawJoint(kneeX, kneeY, 5);
    this.drawJoint(footX, footY, 5);
    this.drawJoint(hipX, hipY, 6);

    const shoulderX = hipX - 45 + t * 12;
    const shoulderY = floorY - 14 - t * 32;
    const headX = shoulderX - 18;
    const headY = shoulderY - 12;

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    const elbowX = shoulderX + (isBicycle ? 18 : 6);
    const elbowY = shoulderY - 15;
    this.drawLimb(shoulderX, shoulderY, elbowX, elbowY, 7, theme.limbColor);
    this.drawJoint(elbowX, elbowY, 4);

    this.drawHead(headX, headY, 14);

    if (t > 0.4) {
      this.drawMusclePulse(hipX - 20, floorY - 24 - t * 12, isBicycle ? theme.accentColor : theme.muscleTensionColor);
    }
  }

  /* 13. Lying Leg Raises */
  renderLegRaises() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.2) + 1) / 2; // 0 flat, 1 90 degrees

    const hipX = width * 0.50;
    const hipY = floorY - 14;

    const shoulderX = hipX - 55;
    const shoulderY = floorY - 14;
    const headX = shoulderX - 20;
    const headY = shoulderY;

    const legAngle = t * (Math.PI / 2);
    const legLen = 70;
    const footX = hipX + Math.cos(legAngle) * legLen;
    const footY = hipY - Math.sin(legAngle) * legLen;

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(hipX, hipY, 6);
    this.drawJoint(shoulderX, shoulderY, 6);

    this.drawLimb(hipX, hipY, footX, footY, 10, theme.torsoColor);
    this.drawJoint(footX, footY, 5);

    this.drawHead(headX, headY, 14);

    if (t > 0.4) {
      this.drawMusclePulse(hipX - 12, hipY - 2, theme.jointColor);
    }
  }

  /* 14. Russian Twist */
  renderRussianTwist() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const rot = Math.sin(time * 3);

    const hipX = width * 0.48;
    const hipY = floorY - 16;

    const kneeX = width * 0.65;
    const kneeY = floorY - 45;
    const footX = width * 0.72;
    const footY = floorY - 25;

    const shoulderX = hipX - 35;
    const shoulderY = floorY - 55;
    const headX = shoulderX - 10;
    const headY = shoulderY - 18;

    this.drawLimb(hipX, hipY, kneeX, kneeY, 9, theme.limbColor);
    this.drawLimb(kneeX, kneeY, footX, footY, 8, theme.limbColor);
    this.drawJoint(footX, footY, 4);
    this.drawJoint(kneeX, kneeY, 5);
    this.drawJoint(hipX, hipY, 6);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    const handX = hipX + rot * 22;
    const handY = floorY - 25;
    this.drawLimb(shoulderX, shoulderY, handX, handY, 7, theme.accentColor);
    this.drawJoint(handX, handY, 5);

    this.drawHead(headX, headY, 14);
    this.drawMusclePulse(hipX - 8, hipY - 15, theme.accentColor);
  }

  /* 15. Burpee */
  renderBurpee() {
    const { width, height, time } = this;
    const theme = this.theme || this.getThemeColors();
    const floorY = height * 0.82;
    const phase = (time * 1.6) % 4; // 0 to 4 continuous sequence

    if (phase < 0.9) {
      // 1. Crouch down & plant hands
      const t = phase / 0.9;
      const footX = width * 0.52;
      const footY = floorY - 5;
      const handX = width * 0.38;
      const handY = floorY - 5;

      const kneeX = footX - 16 * t;
      const kneeY = floorY - 55 + 32 * t;
      const hipX = footX + 10 * (1 - t);
      const hipY = floorY - 105 + 75 * t;

      const shoulderX = handX + 12 * (1 - t);
      const shoulderY = floorY - 60 + 25 * t;
      const headX = shoulderX - 18;
      const headY = shoulderY - 12;

      this.drawLimb(footX, footY, kneeX, kneeY, 9, theme.limbColor);
      this.drawLimb(kneeX, kneeY, hipX, hipY, 10, theme.torsoColor);
      this.drawJoint(footX, footY, 4);
      this.drawJoint(kneeX, kneeY, 5);
      this.drawJoint(hipX, hipY, 6);

      this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
      this.drawJoint(shoulderX, shoulderY, 6);

      this.drawLimb(shoulderX, shoulderY, handX, handY, 7, theme.limbColor);
      this.drawJoint(handX, handY, 4);

      this.drawHead(headX, headY, 14);
    } else if (phase < 2.4) {
      // 2. Plank & Push-up
      const pushupT = (phase - 0.9) / 1.5;
      const dip = Math.sin(pushupT * Math.PI) * 28; // down and up

      const handX = width * 0.36;
      const handY = floorY - 5;
      const footX = width * 0.76;
      const footY = floorY - 5;

      const shoulderX = width * 0.38;
      const shoulderY = floorY - 55 + dip;
      const hipX = width * 0.58;
      const hipY = floorY - 50 + dip * 0.8;

      const elbowX = (handX + shoulderX) / 2 - 14 * (dip / 28);
      const elbowY = (handY + shoulderY) / 2;

      this.drawLimb(hipX, hipY, footX, footY, 8, theme.limbColor);
      this.drawJoint(footX, footY, 4);

      this.drawLimb(shoulderX, shoulderY, hipX, hipY, 12, theme.torsoColor);
      this.drawJoint(hipX, hipY, 6);

      this.drawLimb(shoulderX, shoulderY, elbowX, elbowY, 8, theme.torsoColor);
      this.drawLimb(elbowX, elbowY, handX, handY, 7, theme.limbColor);
      this.drawJoint(elbowX, elbowY, 5);
      this.drawJoint(handX, handY, 4);

      this.drawHead(shoulderX - 22, shoulderY - 6, 14);
      this.drawJoint(shoulderX, shoulderY, 6);

      if (dip > 15) {
        this.drawMusclePulse(shoulderX, shoulderY + 4, theme.muscleTensionColor);
      }
    } else if (phase < 3.1) {
      // 3. Jump feet back to hands (tuck)
      const t = (phase - 2.4) / 0.7;
      const footX = width * 0.76 - t * (width * 0.24);
      const footY = floorY - 5;
      const handX = width * 0.38;
      const handY = floorY - 5;

      const hipX = footX - 10 * t;
      const hipY = floorY - 35 + 10 * t;
      const shoulderX = handX + 6;
      const shoulderY = floorY - 38;

      this.drawLimb(footX, footY, hipX, hipY, 9, theme.limbColor);
      this.drawJoint(footX, footY, 4);
      this.drawJoint(hipX, hipY, 6);

      this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
      this.drawJoint(shoulderX, shoulderY, 6);

      this.drawLimb(shoulderX, shoulderY, handX, handY, 7, theme.limbColor);
      this.drawJoint(handX, handY, 4);

      this.drawHead(shoulderX - 18, shoulderY - 10, 14);
    } else {
      // 4. Explosive vertical jump with overhead reach
      const jumpT = (phase - 3.1) / 0.9;
      const jumpY = Math.sin(jumpT * Math.PI) * 48;

      const centerX = width * 0.5;
      const footY = floorY - 5 - jumpY;
      const hipY = floorY - 105 - jumpY;
      const shoulderY = hipY - 55;
      const headY = shoulderY - 22;

      this.drawLimb(centerX, hipY, centerX - 8, footY, 8, theme.limbColor);
      this.drawLimb(centerX, hipY, centerX + 8, footY, 8, theme.limbColor);
      this.drawJoint(centerX - 8, footY, 4);
      this.drawJoint(centerX + 8, footY, 4);
      this.drawJoint(centerX, hipY, 7);

      this.drawLimb(centerX, hipY, centerX, shoulderY, 12, theme.torsoColor);
      this.drawJoint(centerX, shoulderY, 6);

      // Arms reaching high up
      const handY = shoulderY - 36;
      this.drawLimb(centerX, shoulderY, centerX - 18, handY, 7, theme.limbColor);
      this.drawLimb(centerX, shoulderY, centerX + 18, handY, 7, theme.limbColor);
      this.drawJoint(centerX - 18, handY, 4);
      this.drawJoint(centerX + 18, handY, 4);

      this.drawHead(centerX, headY, 14);

      if (jumpY > 20) {
        this.drawMusclePulse(centerX, shoulderY, theme.accentColor);
      }
    }
  }

  /* 16. Glute Bridge & Single Leg Bridge */
  renderGluteBridge(isSingleLeg = false) {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.2) + 1) / 2;

    const shoulderX = width * 0.32;
    const shoulderY = floorY - 12;
    const headX = shoulderX - 22;
    const headY = shoulderY;

    const footX = width * 0.68;
    const footY = floorY - 5;
    const kneeX = width * 0.60;
    const kneeY = floorY - 45 - t * 15;

    const hipX = width * 0.46;
    const hipY = floorY - 15 - t * 45;

    this.drawLimb(shoulderX, shoulderY, shoulderX + 45, floorY - 5, 7, theme.limbColor);

    this.drawLimb(footX, footY, kneeX, kneeY, 9, theme.limbColor);
    this.drawLimb(kneeX, kneeY, hipX, hipY, 11, theme.torsoColor);
    this.drawJoint(footX, footY, 5);
    this.drawJoint(kneeX, kneeY, 6);

    if (isSingleLeg) {
      const topFootX = hipX + 25;
      const topFootY = hipY - 48;
      this.drawLimb(hipX, hipY, topFootX, topFootY, 9, theme.accentColor);
      this.drawJoint(topFootX, topFootY, 4);
    }

    this.drawJoint(hipX, hipY, 7);

    this.drawLimb(shoulderX, shoulderY, hipX, hipY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    this.drawHead(headX, headY, 14);

    if (t > 0.5) {
      this.drawMusclePulse(hipX + 5, hipY - 5, theme.muscleTensionColor);
    }
  }

  /* 17. Wall Sit */
  renderWallSit() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const microTremor = Math.sin(time * 3) * 1.5;

    const wallX = width * 0.35;
    const footX = width * 0.56;
    const footY = floorY - 5;

    const kneeX = footX;
    const kneeY = floorY - 55;

    const hipX = wallX + 8;
    const hipY = kneeY + microTremor;

    const shoulderX = wallX + 8;
    const shoulderY = hipY - 65;
    const headX = shoulderX + 4;
    const headY = shoulderY - 20;

    this.ctx.strokeStyle = theme.torsoColor;
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.moveTo(wallX, floorY - 160);
    this.ctx.lineTo(wallX, floorY);
    this.ctx.stroke();

    this.drawLimb(footX, footY, kneeX, kneeY, 9, theme.limbColor);
    this.drawLimb(kneeX, kneeY, hipX, hipY, 11, theme.torsoColor);
    this.drawJoint(footX, footY, 5);
    this.drawJoint(kneeX, kneeY, 6);
    this.drawJoint(hipX, hipY, 7);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    this.drawLimb(shoulderX, shoulderY, shoulderX + 22, shoulderY + 28, 7, theme.limbColor);
    this.drawHead(headX, headY, 14);

    this.drawMusclePulse((kneeX + hipX)/2, kneeY - 8, theme.jointColor);
  }

  /* 18. Calf Raises */
  renderCalfRaises() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.5) + 1) / 2; // Up on toes

    const centerX = width * 0.5;
    const lift = t * 24;

    const footX = centerX;
    const footY = floorY - 5 - lift;
    const kneeY = floorY - 65 - lift;
    const hipY = floorY - 115 - lift;
    const shoulderY = hipY - 55;

    this.drawLimb(footX, footY, footX, kneeY, 9, theme.limbColor);
    this.drawLimb(footX, kneeY, footX, hipY, 11, theme.torsoColor);
    this.drawJoint(footX, footY, 5);
    this.drawJoint(footX, kneeY, 6);
    this.drawJoint(footX, hipY, 7);

    this.drawLimb(footX, hipY, footX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(footX, shoulderY, 6);

    this.drawHead(footX, shoulderY - 22, 14);

    if (t > 0.5) {
      this.drawMusclePulse(footX, kneeY + 22, theme.jointColor);
    }
  }

  /* 19. Superman Back Hold */
  renderSuperman() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.2) + 1) / 2;

    const hipX = width * 0.48;
    const hipY = floorY - 12;

    const footX = width * 0.78;
    const footY = floorY - 12 - t * 35;
    const kneeX = width * 0.64;
    const kneeY = floorY - 12 - t * 25;

    const shoulderX = width * 0.34;
    const shoulderY = floorY - 12 - t * 32;
    const handX = width * 0.16;
    const handY = floorY - 12 - t * 45;
    const headX = shoulderX - 12;
    const headY = shoulderY - 12;

    this.drawLimb(hipX, hipY, kneeX, kneeY, 9, theme.limbColor);
    this.drawLimb(kneeX, kneeY, footX, footY, 8, theme.limbColor);
    this.drawJoint(footX, footY, 4);
    this.drawJoint(kneeX, kneeY, 5);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(hipX, hipY, 6);
    this.drawJoint(shoulderX, shoulderY, 6);

    this.drawLimb(shoulderX, shoulderY, handX, handY, 7, theme.limbColor);
    this.drawJoint(handX, handY, 4);

    this.drawHead(headX, headY, 14);

    if (t > 0.5) {
      this.drawMusclePulse(hipX - 15, hipY - 18, theme.accentColor);
    }
  }

  /* 20. Tricep Dips */
  renderDips() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 2.2) + 1) / 2;

    const benchX = width * 0.35;
    const benchH = 50;
    const benchY = floorY - benchH;

    this.ctx.fillStyle = theme.gridColor;
    this.ctx.fillRect(benchX - 45, benchY, 45, benchH);
    this.ctx.strokeStyle = theme.limbColor;
    this.ctx.strokeRect(benchX - 45, benchY, 45, benchH);

    const handX = benchX;
    const handY = benchY;

    const shoulderX = benchX + 12;
    const shoulderY = benchY - 45 + t * 35;
    const hipX = benchX + 16;
    const hipY = benchY + 5 + t * 35;

    const elbowX = benchX - 14 * t;
    const elbowY = (shoulderY + handY) / 2 + 5 * t;

    const footX = width * 0.68;
    const footY = floorY - 5;

    this.drawLimb(hipX, hipY, footX - 25, floorY - 35, 9, theme.limbColor);
    this.drawLimb(footX - 25, floorY - 35, footX, footY, 8, theme.limbColor);
    this.drawJoint(footX, footY, 5);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(hipX, hipY, 6);
    this.drawJoint(shoulderX, shoulderY, 6);

    this.drawLimb(shoulderX, shoulderY, elbowX, elbowY, 8, theme.accentColor);
    this.drawLimb(elbowX, elbowY, handX, handY, 7, theme.limbColor);
    this.drawJoint(elbowX, elbowY, 5);
    this.drawJoint(handX, handY, 5);

    this.drawHead(shoulderX + 2, shoulderY - 20, 14);

    if (t > 0.5) {
      this.drawMusclePulse(elbowX + 5, elbowY - 10, theme.muscleTensionColor);
    }
  }

  /* 21. High Knees Running */
  renderHighKnees() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const cadence = Math.sin(time * 5);

    const bounce = Math.abs(Math.sin(time * 5)) * 14;
    const hipX = width * 0.5;
    const hipY = floorY - 100 - bounce;
    const shoulderX = hipX - 4;
    const shoulderY = hipY - 55;
    const headX = shoulderX;
    const headY = shoulderY - 20;

    const leg1High = cadence > 0;
    
    const knee1X = hipX - (leg1High ? 28 : 5);
    const knee1Y = leg1High ? hipY - 5 : floorY - 45;
    const foot1X = hipX - (leg1High ? 22 : 0);
    const foot1Y = leg1High ? hipY + 35 : floorY - 5;

    const knee2X = hipX - (!leg1High ? 28 : 5);
    const knee2Y = !leg1High ? hipY - 5 : floorY - 45;
    const foot2X = hipX - (!leg1High ? 22 : 0);
    const foot2Y = !leg1High ? hipY + 35 : floorY - 5;

    this.drawLimb(hipX, hipY, knee1X, knee1Y, 9, theme.limbColor);
    this.drawLimb(knee1X, knee1Y, foot1X, foot1Y, 8, theme.limbColor);
    this.drawJoint(foot1X, foot1Y, 5);

    this.drawLimb(hipX, hipY, knee2X, knee2Y, 9, theme.torsoColor);
    this.drawLimb(knee2X, knee2Y, foot2X, foot2Y, 8, theme.torsoColor);
    this.drawJoint(foot2X, foot2Y, 5);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(hipX, hipY, 7);
    this.drawJoint(shoulderX, shoulderY, 6);

    const arm1X = shoulderX + (leg1High ? 25 : -25);
    const arm1Y = shoulderY + (leg1High ? 25 : -10);
    this.drawLimb(shoulderX, shoulderY, arm1X, arm1Y, 7, theme.limbColor);

    this.drawHead(headX, headY, 14);
    this.drawMusclePulse(hipX - 10, hipY - 15, theme.accentColor);
  }

  /* 22. Inchworm Walkouts */
  renderInchworm() {
    const { width, height, time } = this;
    const theme = this.getThemeColors();
    const floorY = height * 0.82;
    const t = (Math.sin(time * 1.8) + 1) / 2; // Standing fold to full plank

    const footX = width * 0.75;
    const footY = floorY - 5;

    const handX = footX - 30 - t * 90;
    const handY = floorY - 5;

    const hipX = footX - 25 - t * 45;
    const hipY = floorY - 80 + t * 35;

    const shoulderX = handX + 15;
    const shoulderY = floorY - 20 - t * 25;

    this.drawLimb(footX, footY, hipX, hipY, 9, theme.limbColor);
    this.drawJoint(footX, footY, 4);
    this.drawJoint(hipX, hipY, 7);

    this.drawLimb(hipX, hipY, shoulderX, shoulderY, 12, theme.torsoColor);
    this.drawJoint(shoulderX, shoulderY, 6);

    this.drawLimb(shoulderX, shoulderY, handX, handY, 8, theme.limbColor);
    this.drawJoint(handX, handY, 4);

    this.drawHead(shoulderX - 18, shoulderY - 8, 14);

    if (t > 0.6) {
      this.drawMusclePulse(hipX, hipY + 8, theme.jointColor);
    }
  }
}
