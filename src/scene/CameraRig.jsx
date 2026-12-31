import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CAMERA_LOOKAT_POINTS, CAMERA_POSITION_POINTS } from './orbitalConfig';

function isInteractiveTarget(target) {
  if (!target || !(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      'a, button, input, textarea, select, label, [role="dialog"], [role="button"], [role="tab"]'
    )
  );
}

export default function CameraRig({ scrollProgressRef, reducedMotion = false }) {
  const { camera } = useThree();

  const positionCurve = useMemo(
    () => new THREE.CatmullRomCurve3(CAMERA_POSITION_POINTS, false, 'catmullrom', 0.45),
    []
  );

  const lookAtCurve = useMemo(
    () => new THREE.CatmullRomCurve3(CAMERA_LOOKAT_POINTS, false, 'catmullrom', 0.45),
    []
  );

  // Subtle hover parallax
  const hoverRef = useRef({ x: 0, y: 0 });
  const smoothHoverRef = useRef({ x: 0, y: 0 });

  // Full 360° drag/swipe free-look that eases back smoothly on release
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    targetYaw: 0,
    targetPitch: 0,
    yaw: 0,
    pitch: 0,
    holdTimer: 0,
  });

  const smoothProgressRef = useRef(0);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLookAt = useMemo(() => new THREE.Vector3(), []);
  const baseQuat = useMemo(() => new THREE.Quaternion(), []);
  const freeQuat = useMemo(() => new THREE.Quaternion(), []);
  const freeEuler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const dummyCam = useMemo(() => new THREE.PerspectiveCamera(), []);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.holdTimer = 0;
    };

    const onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      hoverRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      hoverRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);

      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;

      dragRef.current.targetYaw -= dx * 0.0048;
      dragRef.current.targetPitch = THREE.MathUtils.clamp(
        dragRef.current.targetPitch - dy * 0.0042,
        -1.35,
        1.35
      );
    };

    const onPointerUp = () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      dragRef.current.holdTimer = 0.55; // Brief hold before easing back to content view
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const rawProgress = THREE.MathUtils.clamp(scrollProgressRef.current || 0, 0, 1);

    const progressLerp = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.0);
    smoothProgressRef.current = THREE.MathUtils.lerp(
      smoothProgressRef.current,
      rawProgress,
      progressLerp
    );

    const hoverLerp = reducedMotion ? 0.05 : 1 - Math.exp(-dt * 2.8);
    smoothHoverRef.current.x = THREE.MathUtils.lerp(
      smoothHoverRef.current.x,
      hoverRef.current.x,
      hoverLerp
    );
    smoothHoverRef.current.y = THREE.MathUtils.lerp(
      smoothHoverRef.current.y,
      hoverRef.current.y,
      hoverLerp
    );

    // Ease free-look back toward 0 after release
    const d = dragRef.current;
    if (!d.active) {
      if (d.holdTimer > 0) {
        d.holdTimer = Math.max(0, d.holdTimer - dt);
      } else {
        const returnLerp = 1 - Math.exp(-dt * 2.4);
        d.targetYaw = THREE.MathUtils.lerp(d.targetYaw, 0, returnLerp);
        d.targetPitch = THREE.MathUtils.lerp(d.targetPitch, 0, returnLerp);
      }
    }

    const dragLerp = 1 - Math.exp(-dt * 9.0);
    d.yaw = THREE.MathUtils.lerp(d.yaw, d.targetYaw, dragLerp);
    d.pitch = THREE.MathUtils.lerp(d.pitch, d.targetPitch, dragLerp);

    positionCurve.getPointAt(smoothProgressRef.current, targetPos);
    lookAtCurve.getPointAt(smoothProgressRef.current, targetLookAt);

    // Subtle zero-gravity float
    const t = clock.getElapsedTime();
    const driftScale = reducedMotion ? 0 : 1;
    const driftX = Math.sin(t * 0.28) * 0.1 * driftScale;
    const driftY = Math.cos(t * 0.23) * 0.08 * driftScale;

    camera.position.set(
      targetPos.x + driftX,
      targetPos.y + driftY,
      targetPos.z
    );

    // Compute base orientation looking at the orbital content target
    dummyCam.position.copy(camera.position);
    dummyCam.lookAt(
      targetLookAt.x + smoothHoverRef.current.x * (reducedMotion ? 0.2 : 0.85),
      targetLookAt.y - smoothHoverRef.current.y * (reducedMotion ? 0.15 : 0.55),
      targetLookAt.z
    );
    baseQuat.copy(dummyCam.quaternion);

    // Apply free-look yaw/pitch rotation on top of base orientation
    freeEuler.set(d.pitch, d.yaw, 0, 'YXZ');
    freeQuat.setFromEuler(freeEuler);
    camera.quaternion.copy(baseQuat).multiply(freeQuat);
  });

  return null;
}
