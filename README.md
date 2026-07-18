# OpenCV Face Filters

A real-time face filter application using Python and OpenCV. This application uses your computer's webcam to detect faces and apply fun digital filters on the fly.

## Features

- Real-time face detection using Haar Cascades.
- Four selectable digital filters:
  - 1: Dog filter
  - 2: Sunglasses filter
  - 3: Cute blush & hearts filter
  - 4: Robot HUD filter
  - 5: World Cup 2026 filter
- Debug mode to show the face-detection bounding boxes.
- Screenshot capability to save your filtered images.

## Prerequisites

- Python 3.x

## Installation

1. **Install Python**: Download and install Python from [python.org](https://www.python.org/).
2. **Create a virtual environment (Optional but recommended)**:
   ```bash
   python -m venv venv
   ```
3. **Activate the virtual environment**:
   - On Windows:
     ```bash
     venv\Scripts\activate
     ```
   - On macOS and Linux:
     ```bash
     source venv/bin/activate
     ```
4. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application

Run the application using Python:
```bash
python main.py
```

### Keyboard Controls

- `1`: Select the Dog filter.
- `2`: Select the Sunglasses filter.
- `3`: Select the Cute filter.
- `4`: Select the Robot filter.
- `5`: Select the World Cup 2026 filter.
- `0`: Turn the filter off.
- `D`: Toggle face-detection debug rectangles.
- `S`: Save the current filtered frame as a timestamped PNG file.
- `Q` or `Escape`: Quit the application.

## Troubleshooting

- **Webcam not opening**: Make sure no other application is using your webcam. 
  - On Windows: If index 0 doesn't work, try modifying the `cv2.VideoCapture(0)` to `cv2.VideoCapture(1)` or `2`.
  - On macOS: Terminal or your IDE might require camera permissions. Check System Settings > Privacy & Security > Camera and ensure your terminal/IDE has access.
