import cv2
import numpy as np
import time
from datetime import datetime
from typing import Tuple

def alpha_blend(background: np.ndarray, foreground: np.ndarray, alpha_mask: np.ndarray, x: int, y: int) -> None:
    """Blends a foreground image with an alpha mask onto the background at (x, y)."""
    fh, fw = foreground.shape[:2]
    bh, bw = background.shape[:2]
    
    # Check boundaries
    x1, x2 = max(0, x), min(bw, x + fw)
    y1, y2 = max(0, y), min(bh, y + fh)
    
    if x1 >= x2 or y1 >= y2:
        return
        
    fx1, fx2 = x1 - x, fw - (x + fw - x2)
    fy1, fy2 = y1 - y, fh - (y + fh - y2)
    
    alpha = alpha_mask[fy1:fy2, fx1:fx2]
    inv_alpha = 1.0 - alpha
    
    for c in range(3):
        background[y1:y2, x1:x2, c] = (
            alpha * foreground[fy1:fy2, fx1:fx2, c] +
            inv_alpha * background[y1:y2, x1:x2, c]
        )

def draw_dog_filter(frame: np.ndarray, x: int, y: int, w: int, h: int) -> None:
    """Draws a simple dog filter on the face."""
    color_brown = (50, 100, 150)
    color_black = (0, 0, 0)
    color_pink = (147, 20, 255)
    
    # Ears
    cv2.ellipse(frame, (x, y - int(h * 0.1)), (int(w * 0.2), int(h * 0.3)), 30, 0, 360, color_brown, -1)
    cv2.ellipse(frame, (x + w, y - int(h * 0.1)), (int(w * 0.2), int(h * 0.3)), -30, 0, 360, color_brown, -1)
    
    # Nose
    nose_x = x + w // 2
    nose_y = y + int(h * 0.6)
    cv2.ellipse(frame, (nose_x, nose_y), (int(w * 0.12), int(h * 0.08)), 0, 0, 360, color_black, -1)
    
    # Mouth line
    cv2.line(frame, (nose_x, nose_y + int(h * 0.08)), (nose_x, nose_y + int(h * 0.15)), color_black, 2)
    
    # Mouth curves
    cv2.ellipse(frame, (nose_x - int(w * 0.1), nose_y + int(h * 0.15)), (int(w * 0.1), int(h * 0.05)), 0, 0, 180, color_black, 2)
    cv2.ellipse(frame, (nose_x + int(w * 0.1), nose_y + int(h * 0.15)), (int(w * 0.1), int(h * 0.05)), 0, 0, 180, color_black, 2)
    
    # Tongue
    cv2.ellipse(frame, (nose_x, nose_y + int(h * 0.22)), (int(w * 0.08), int(h * 0.1)), 0, 0, 180, color_pink, -1)

def draw_sunglasses_filter(frame: np.ndarray, x: int, y: int, w: int, h: int) -> None:
    """Draws sunglasses on the upper part of the face."""
    color_glass = (30, 30, 30)
    color_highlight = (255, 255, 255)
    
    eye_y = y + int(h * 0.35)
    lens_w = int(w * 0.3)
    lens_h = int(h * 0.2)
    left_eye_x = x + int(w * 0.28)
    right_eye_x = x + int(w * 0.72)
    
    # Bridge
    cv2.line(frame, (left_eye_x, eye_y), (right_eye_x, eye_y), color_glass, int(h * 0.04))
    
    # Arms
    cv2.line(frame, (x, eye_y - int(h * 0.05)), (left_eye_x, eye_y), color_glass, int(h * 0.02))
    cv2.line(frame, (x + w, eye_y - int(h * 0.05)), (right_eye_x, eye_y), color_glass, int(h * 0.02))
    
    # Lenses
    cv2.ellipse(frame, (left_eye_x, eye_y), (lens_w // 2, lens_h // 2), 0, 0, 360, color_glass, -1)
    cv2.ellipse(frame, (right_eye_x, eye_y), (lens_w // 2, lens_h // 2), 0, 0, 360, color_glass, -1)
    
    # Highlights
    cv2.circle(frame, (left_eye_x - int(lens_w * 0.2), eye_y - int(lens_h * 0.2)), int(lens_w * 0.1), color_highlight, -1)
    cv2.circle(frame, (right_eye_x - int(lens_w * 0.2), eye_y - int(lens_h * 0.2)), int(lens_w * 0.1), color_highlight, -1)

def draw_heart(frame: np.ndarray, x: int, y: int, size: int, color: Tuple[int, int, int]) -> None:
    """Draws a simple heart using overlapping circles and a polygon."""
    r = size // 2
    # Left and right circles
    cv2.circle(frame, (x - r // 2, y), r, color, -1)
    cv2.circle(frame, (x + r // 2, y), r, color, -1)
    # Triangle for the bottom
    pts = np.array([
        [x - r - r//2 + 1, y],
        [x + r + r//2 - 1, y],
        [x, y + r + r//2]
    ], np.int32)
    cv2.fillPoly(frame, [pts], color)

def draw_cute_filter(frame: np.ndarray, x: int, y: int, w: int, h: int) -> None:
    """Draws blush on cheeks and floating hearts above head."""
    color_blush = (180, 180, 255) # Pinkish in BGR
    
    # Create an overlay for alpha blending blush
    overlay = frame.copy()
    
    left_cheek_x = x + int(w * 0.2)
    right_cheek_x = x + int(w * 0.8)
    cheek_y = y + int(h * 0.55)
    cheek_radius = int(w * 0.15)
    
    # Blush
    cv2.circle(overlay, (left_cheek_x, cheek_y), cheek_radius, color_blush, -1)
    cv2.circle(overlay, (right_cheek_x, cheek_y), cheek_radius, color_blush, -1)
    
    # Blend blush with 40% opacity
    cv2.addWeighted(overlay, 0.4, frame, 0.6, 0, frame)
    
    # Floating hearts
    t = time.time()
    offset_y = int(np.sin(t * 3) * 10)
    draw_heart(frame, x + int(w * 0.3), y - int(h * 0.1) + offset_y, int(w * 0.08), (147, 20, 255))
    draw_heart(frame, x + int(w * 0.7), y - int(h * 0.2) - offset_y, int(w * 0.06), (147, 20, 255))
    
    # Sparkle
    sparkle_x = x + int(w * 0.9)
    sparkle_y = y + int(h * 0.2)
    color_sparkle = (255, 255, 255)
    size = int(w * 0.05)
    cv2.line(frame, (sparkle_x - size, sparkle_y), (sparkle_x + size, sparkle_y), color_sparkle, 2)
    cv2.line(frame, (sparkle_x, sparkle_y - size), (sparkle_x, sparkle_y + size), color_sparkle, 2)

def draw_robot_filter(frame: np.ndarray, x: int, y: int, w: int, h: int) -> None:
    """Draws a robot HUD filter."""
    color_cyan = (255, 255, 0)
    
    # Visor overlay
    overlay = frame.copy()
    visor_y1 = y + int(h * 0.2)
    visor_y2 = y + int(h * 0.5)
    cv2.rectangle(overlay, (x, visor_y1), (x + w, visor_y2), (255, 100, 0), -1)
    cv2.addWeighted(overlay, 0.3, frame, 0.7, 0, frame)
    
    # Visor borders
    cv2.rectangle(frame, (x, visor_y1), (x + w, visor_y2), color_cyan, 2)
    
    # Target reticle
    cx, cy = x + w // 2, y + h // 2
    r = int(w * 0.2)
    cv2.circle(frame, (cx, cy), r, color_cyan, 1)
    cv2.line(frame, (cx - r - 10, cy), (cx - r + 10, cy), color_cyan, 2)
    cv2.line(frame, (cx + r - 10, cy), (cx + r + 10, cy), color_cyan, 2)
    cv2.line(frame, (cx, cy - r - 10), (cx, cy - r + 10), color_cyan, 2)
    cv2.line(frame, (cx, cy + r - 10), (cx, cy + r + 10), color_cyan, 2)
    
    # Corners
    length = int(w * 0.15)
    # Top left
    cv2.line(frame, (x, y), (x + length, y), color_cyan, 3)
    cv2.line(frame, (x, y), (x, y + length), color_cyan, 3)
    # Top right
    cv2.line(frame, (x + w, y), (x + w - length, y), color_cyan, 3)
    cv2.line(frame, (x + w, y), (x + w, y + length), color_cyan, 3)
    # Bottom left
    cv2.line(frame, (x, y + h), (x + length, y + h), color_cyan, 3)
    cv2.line(frame, (x, y + h), (x, y + h - length), color_cyan, 3)
    # Bottom right
    cv2.line(frame, (x + w, y + h), (x + w - length, y + h), color_cyan, 3)
    cv2.line(frame, (x + w, y + h), (x + w, y + h - length), color_cyan, 3)
    
    # HUD Text
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = max(0.4, w * 0.003)
    cv2.putText(frame, "FACE LOCKED", (x + 5, y + h - 10), font, font_scale, color_cyan, 1, cv2.LINE_AA)
    
def draw_world_cup_filter(frame: np.ndarray, x: int, y: int, w: int, h: int) -> None:
    """Draws a World Cup 2026 headband filter."""
    color_band = (0, 0, 200) # Red
    color_text = (255, 255, 255) # White
    
    # Headband rectangle
    band_y1 = y - int(h * 0.05)
    band_y2 = y + int(h * 0.1)
    cv2.rectangle(frame, (x, band_y1), (x + w, band_y2), color_band, -1)
    
    # Text
    text = "World Cup 2026"
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = max(0.4, w * 0.0025)
    text_size = cv2.getTextSize(text, font, font_scale, 2)[0]
    
    text_x = x + (w - text_size[0]) // 2
    text_y = band_y1 + (band_y2 - band_y1 + text_size[1]) // 2
    
    cv2.putText(frame, text, (text_x, text_y), font, font_scale, color_text, 2, cv2.LINE_AA)

def draw_cat_filter(frame: np.ndarray, x: int, y: int, w: int, h: int) -> None:
    """Draws a cat filter on the face."""
    color_black = (0, 0, 0)
    color_pink = (200, 150, 255) # Light pink
    
    # Ears (Triangles)
    pts_left_ear = np.array([
        [x, y],
        [x + int(w * 0.2), y - int(h * 0.2)],
        [x + int(w * 0.3), y]
    ], np.int32)
    cv2.fillPoly(frame, [pts_left_ear], color_black)
    cv2.fillPoly(frame, [np.array([[x+2, y-2], [x + int(w * 0.2), y - int(h * 0.2) + 5], [x + int(w * 0.3)-2, y-2]], np.int32)], color_pink)

    pts_right_ear = np.array([
        [x + w, y],
        [x + w - int(w * 0.2), y - int(h * 0.2)],
        [x + w - int(w * 0.3), y]
    ], np.int32)
    cv2.fillPoly(frame, [pts_right_ear], color_black)
    cv2.fillPoly(frame, [np.array([[x+w-2, y-2], [x + w - int(w * 0.2), y - int(h * 0.2) + 5], [x + w - int(w * 0.3)+2, y-2]], np.int32)], color_pink)
    
    # Nose
    nose_x = x + w // 2
    nose_y = y + int(h * 0.55)
    pts_nose = np.array([
        [nose_x - int(w * 0.08), nose_y],
        [nose_x + int(w * 0.08), nose_y],
        [nose_x, nose_y + int(h * 0.08)]
    ], np.int32)
    cv2.fillPoly(frame, [pts_nose], color_pink)
    
    # Whiskers
    # Left whiskers
    cv2.line(frame, (nose_x - int(w * 0.1), nose_y), (nose_x - int(w * 0.4), nose_y - int(h * 0.05)), color_black, 2)
    cv2.line(frame, (nose_x - int(w * 0.1), nose_y + 5), (nose_x - int(w * 0.4), nose_y + 5), color_black, 2)
    cv2.line(frame, (nose_x - int(w * 0.1), nose_y + 10), (nose_x - int(w * 0.4), nose_y + int(h * 0.05) + 10), color_black, 2)
    # Right whiskers
    cv2.line(frame, (nose_x + int(w * 0.1), nose_y), (nose_x + int(w * 0.4), nose_y - int(h * 0.05)), color_black, 2)
    cv2.line(frame, (nose_x + int(w * 0.1), nose_y + 5), (nose_x + int(w * 0.4), nose_y + 5), color_black, 2)
    cv2.line(frame, (nose_x + int(w * 0.1), nose_y + 10), (nose_x + int(w * 0.4), nose_y + int(h * 0.05) + 10), color_black, 2)

def draw_interface(frame: np.ndarray, current_filter: int) -> None:
    """Draws the user interface on top of the frame."""
    filter_names = {
        0: "OFF",
        1: "Dog",
        2: "Sunglasses",
        3: "Cute",
        4: "Robot",
        5: "World Cup",
        6: "Cat"
    }
    name = filter_names.get(current_filter, "OFF")
    
    # Draw semi-transparent background for top text
    overlay = frame.copy()
    cv2.rectangle(overlay, (0, 0), (250, 40), (0, 0, 0), -1)
    cv2.rectangle(overlay, (0, frame.shape[0] - 80), (450, frame.shape[0]), (0, 0, 0), -1)
    cv2.addWeighted(overlay, 0.5, frame, 0.5, 0, frame)
    
    # Top-left text
    font = cv2.FONT_HERSHEY_SIMPLEX
    cv2.putText(frame, f"Filter: {name}", (10, 25), font, 0.7, (255, 255, 255), 2, cv2.LINE_AA)
    
    # Bottom controls text
    controls = [
        "1-6: Select Filter | 0: OFF",
        "D: Toggle Debug | S: Screenshot | Q/Esc: Quit"
    ]
    cv2.putText(frame, controls[0], (10, frame.shape[0] - 45), font, 0.5, (200, 200, 200), 1, cv2.LINE_AA)
    cv2.putText(frame, controls[1], (10, frame.shape[0] - 15), font, 0.5, (200, 200, 200), 1, cv2.LINE_AA)

def main() -> None:
    # Print startup message
    print("=" * 40)
    print("OpenCV Face Filters Started")
    print("Controls:")
    print(" 1-6 : Select filters")
    print(" 0   : Turn filter off")
    print(" D   : Toggle debug rectangles")
    print(" S   : Save screenshot")
    print(" Q   : Quit")
    print("=" * 40)

    # Initialize webcam
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("Error: Could not open webcam.")
        print("Tip: If using Windows, try changing cv2.VideoCapture(0) to (1) or (2).")
        print("Tip: On macOS, ensure Terminal or your IDE has Camera permissions.")
        return

    # Set resolution
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    # Load Haar cascade
    cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    face_cascade = cv2.CascadeClassifier(cascade_path)
    if face_cascade.empty():
        print(f"Error: Could not load Haar cascade from {cascade_path}")
        cap.release()
        return

    current_filter = 0
    debug_mode = False

    cv2.namedWindow("OpenCV Face Filters")

    while True:
        ret, frame = cap.read()
        if not ret:
            print("Error: Failed to read from webcam.")
            time.sleep(1) # prevent rapid looping on failure
            continue
            
        # Flip frame horizontally for mirror effect
        frame = cv2.flip(frame, 1)
        
        # Convert to grayscale and improve contrast
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        gray = cv2.equalizeHist(gray)
        
        # Detect faces
        faces = face_cascade.detectMultiScale(
            gray, 
            scaleFactor=1.1, 
            minNeighbors=5, 
            minSize=(80, 80)
        )
        
        for (x, y, w, h) in faces:
            if debug_mode:
                cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 2)
                
            if current_filter == 1:
                draw_dog_filter(frame, x, y, w, h)
            elif current_filter == 2:
                draw_sunglasses_filter(frame, x, y, w, h)
            elif current_filter == 3:
                draw_cute_filter(frame, x, y, w, h)
            elif current_filter == 4:
                draw_robot_filter(frame, x, y, w, h)
            elif current_filter == 5:
                draw_world_cup_filter(frame, x, y, w, h)
            elif current_filter == 6:
                draw_cat_filter(frame, x, y, w, h)
                
        draw_interface(frame, current_filter)
        cv2.imshow("OpenCV Face Filters", frame)
        
        key = cv2.waitKey(1) & 0xFF
        if key in [ord('q'), ord('Q'), 27]: # Q or Esc
            break
        elif key == ord('0'):
            current_filter = 0
        elif key == ord('1'):
            current_filter = 1
        elif key == ord('2'):
            current_filter = 2
        elif key == ord('3'):
            current_filter = 3
        elif key == ord('4'):
            current_filter = 4
        elif key == ord('5'):
            current_filter = 5
        elif key == ord('6'):
            current_filter = 6
        elif key in [ord('d'), ord('D')]:
            debug_mode = not debug_mode
        elif key in [ord('s'), ord('S')]:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"face_filter_{timestamp}.png"
            cv2.imwrite(filename, frame)
            print(f"Saved screenshot: {filename}")

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
