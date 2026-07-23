import { useEffect, useRef, useState, useCallback } from 'react';
import { GestureRecognizer, FilesetResolver } from '@mediapipe/tasks-vision';

export type GestureState = 
  | 'None' 
  | 'Closed_Fist' 
  | 'Open_Palm' 
  | 'Pointing_Up' 
  | 'Thumb_Down' 
  | 'Thumb_Up' 
  | 'Victory' 
  | 'ILoveYou' 
  | 'Call_Me' 
  | 'OK_Sign' 
  | 'Pinch' 
  | 'Finger_Heart' 
  | 'Four_Fingers' 
  | 'Three_Fingers';

function distance(p1: {x: number; y: number}, p2: {x: number; y: number}): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

function classifyHandLandmarks(landmarks: {x: number; y: number; z: number}[]): GestureState {
  if (!landmarks || landmarks.length < 21) return 'None';

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];

  const indexTip = landmarks[8];
  const indexPip = landmarks[6];
  const indexMcp = landmarks[5];

  const middleTip = landmarks[12];
  const middlePip = landmarks[10];
  const middleMcp = landmarks[9];

  const ringTip = landmarks[16];
  const ringPip = landmarks[14];

  const pinkyTip = landmarks[20];
  const pinkyPip = landmarks[18];

  // Distances from wrist
  const thumbDist = distance(thumbTip, wrist);
  const indexDist = distance(indexTip, wrist);
  const middleDist = distance(middleTip, wrist);
  const ringDist = distance(ringTip, wrist);
  const pinkyDist = distance(pinkyTip, wrist);

  // Is extended check (tip further from wrist than PIP/MCP)
  const isIndexExt = indexDist > distance(indexPip, wrist) * 1.15;
  const isMiddleExt = middleDist > distance(middlePip, wrist) * 1.15;
  const isRingExt = ringDist > distance(ringPip, wrist) * 1.15;
  const isPinkyExt = pinkyDist > distance(pinkyPip, wrist) * 1.15;
  const isThumbExt = thumbDist > distance(thumbMcp, wrist) * 1.2;

  // Specific Tip Distances
  const thumbIndexDist = distance(thumbTip, indexTip);
  const thumbMiddleDist = distance(thumbTip, middleTip);

  // 1. Call Me (Thumb & Pinky extended, Index/Middle/Ring curled)
  if (isThumbExt && isPinkyExt && !isIndexExt && !isMiddleExt && !isRingExt) {
    return 'Call_Me';
  }

  // 2. OK Sign (Thumb & Index tips close, Middle/Ring/Pinky extended)
  if (thumbIndexDist < 0.08 && isMiddleExt && isRingExt) {
    return 'OK_Sign';
  }

  // 3. Pinch (Thumb & Index tips close, other fingers curled)
  if (thumbIndexDist < 0.07 && !isMiddleExt && !isRingExt) {
    return 'Pinch';
  }

  // 4. Finger Heart (Thumb & Index tips overlapping/touching near index joint)
  if (distance(thumbTip, indexPip) < 0.06 && !isMiddleExt && !isRingExt) {
    return 'Finger_Heart';
  }

  // 5. Four Fingers (Index, Middle, Ring, Pinky extended, Thumb folded)
  if (isIndexExt && isMiddleExt && isRingExt && isPinkyExt && !isThumbExt) {
    return 'Four_Fingers';
  }

  // 6. Three Fingers (Index, Middle, Ring extended, Pinky & Thumb folded)
  if (isIndexExt && isMiddleExt && isRingExt && !isPinkyExt && !isThumbExt) {
    return 'Three_Fingers';
  }

  // 7. Victory (Index & Middle extended)
  if (isIndexExt && isMiddleExt && !isRingExt && !isPinkyExt) {
    return 'Victory';
  }

  // 8. Pointing Up (Only Index extended)
  if (isIndexExt && !isMiddleExt && !isRingExt && !isPinkyExt) {
    return 'Pointing_Up';
  }

  // 9. ILoveYou / Rock (Thumb, Index, Pinky extended)
  if (isThumbExt && isIndexExt && isPinkyExt && !isMiddleExt && !isRingExt) {
    return 'ILoveYou';
  }

  // 10. Thumbs Up / Down
  if (isThumbExt && !isIndexExt && !isMiddleExt && !isRingExt && !isPinkyExt) {
    if (thumbTip.y < wrist.y - 0.1) return 'Thumb_Up';
    if (thumbTip.y > wrist.y + 0.1) return 'Thumb_Down';
  }

  // 11. Open Palm
  if (isIndexExt && isMiddleExt && isRingExt && isPinkyExt && isThumbExt) {
    return 'Open_Palm';
  }

  // 12. Closed Fist
  if (!isIndexExt && !isMiddleExt && !isRingExt && !isPinkyExt) {
    return 'Closed_Fist';
  }

  return 'None';
}

function drawLandmarks(ctx: CanvasRenderingContext2D, landmarks: {x: number, y: number, z: number}[], width: number, height: number) {
    // Draw connections
    const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4], // thumb
        [0, 5], [5, 6], [6, 7], [7, 8], // index
        [5, 9], [9, 10], [10, 11], [11, 12], // middle
        [9, 13], [13, 14], [14, 15], [15, 16], // ring
        [13, 17], [0, 17], [17, 18], [18, 19], [19, 20] // pinky
    ];
    ctx.strokeStyle = '#00FF00';
    ctx.lineWidth = 3;
    for (const [i, j] of connections) {
        if (!landmarks[i] || !landmarks[j]) continue;
        ctx.beginPath();
        ctx.moveTo(landmarks[i].x * width, landmarks[i].y * height);
        ctx.lineTo(landmarks[j].x * width, landmarks[j].y * height);
        ctx.stroke();
    }
    
    // Draw joints
    ctx.fillStyle = '#FF0000';
    for (const lm of landmarks) {
        ctx.beginPath();
        ctx.arc(lm.x * width, lm.y * height, 4, 0, 2 * Math.PI);
        ctx.fill();
    }
}

export function useGestureRecognizer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gestureRecognizer, setGestureRecognizer] = useState<GestureRecognizer | null>(null);
  const [currentGesture, setCurrentGesture] = useState<GestureState>('None');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize Gesture Recognizer with fallback
  useEffect(() => {
    async function initialize() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
        );
        let recognizer: GestureRecognizer;
        try {
          recognizer = await GestureRecognizer.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            numHands: 1,
          });
        } catch (gpuError) {
          console.warn('GPU delegate failed, falling back to CPU:', gpuError);
          recognizer = await GestureRecognizer.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numHands: 1,
          });
        }
        setGestureRecognizer(recognizer);
        setIsLoading(false);
      } catch (err) {
        console.error('Error initializing MediaPipe:', err);
        setError('Failed to load MediaPipe models. Interactive buttons can still be used below.');
        setIsLoading(false);
      }
    }
    initialize();
  }, []);

  // Start Camera
  const startCamera = useCallback(async () => {
    if (!videoRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      });
      videoRef.current.srcObject = stream;
      videoRef.current.addEventListener('loadeddata', () => {
        setIsCameraActive(true);
        if (videoRef.current) {
          videoRef.current.play();
        }
      }, { once: true });
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Camera access denied or unavailable.');
    }
  }, []);

  // Stop Camera
  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
      setCurrentGesture('None');
      
      // Clear canvas
      if (canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
              ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          }
      }
    }
  }, []);

  // Render loop
  useEffect(() => {
    if (!isCameraActive || !gestureRecognizer || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastVideoTime = -1;

    function renderLoop() {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        const startTimeMs = performance.now();
        if (video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          
          // Match canvas internal size to video stream resolution
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
          }
          
          const results = gestureRecognizer!.recognizeForVideo(video, startTimeMs);

          ctx!.clearRect(0, 0, canvas.width, canvas.height);
          
          let detected: GestureState = 'None';

          if (results.landmarks && results.landmarks.length > 0) {
             for (const landmarks of results.landmarks) {
                 drawLandmarks(ctx!, landmarks, canvas.width, canvas.height);
             }
             // Try heuristic classifier
             const heuristic = classifyHandLandmarks(results.landmarks[0]);
             if (heuristic !== 'None') {
               detected = heuristic;
             }
          }

          if (detected === 'None' && results.gestures && results.gestures.length > 0 && results.gestures[0].length > 0) {
             const categoryName = results.gestures[0][0].categoryName as GestureState;
             const score = results.gestures[0][0].score;
             if (score > 0.6 && categoryName !== 'None') {
                detected = categoryName;
             }
          }

          setCurrentGesture(detected);
        }
      }
      animationFrameId = requestAnimationFrame(renderLoop);
    }
    
    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isCameraActive, gestureRecognizer]);

  return {
    videoRef,
    canvasRef,
    currentGesture,
    isCameraActive,
    isLoading,
    error,
    startCamera,
    stopCamera,
  };
}
