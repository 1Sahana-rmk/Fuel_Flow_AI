import cv2
import json
from ultralytics import YOLO

VIDEO_PATH = "traffic_sample.mp4"
MODEL_PATH = "yolo11s.pt"
ROI_PATH = "roi_coordinates.json"

# Load ROI coordinates
with open(ROI_PATH, "r") as file:
    roi_points = json.load(file)

roi_polygon = cv2.convexHull(
    cv2.UMat(
        __import__("numpy").array(roi_points, dtype="int32")
    )
)

# Convert polygon to NumPy array
import numpy as np
roi_polygon = np.array(roi_points, dtype=np.int32)

# Load YOLO model
model = YOLO(MODEL_PATH)

# Get video properties
cap = cv2.VideoCapture(VIDEO_PATH)

fps = cap.get(cv2.CAP_PROP_FPS)
width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

cap.release()

# Output video
writer = cv2.VideoWriter(
    "roi_output.mp4",
    cv2.VideoWriter_fourcc(*"mp4v"),
    fps,
    (width, height)
)

vehicle_names = {
    2: "Car",
    3: "Motorcycle",
    5: "Bus",
    7: "Truck"
}

frame_number = 0
# Dwell-time tracking
first_seen = {}
last_seen = {}

# Stationary vehicle tracking
previous_centers = {}
stationary_since = {}

MOVE_THRESHOLD = 8          # pixels
STATIONARY_THRESHOLD = 3    # seconds

WAITING_THRESHOLD = 5  # seconds (temporary test threshold)
TRACK_TIMEOUT = 1.0    # seconds allowed for temporary detection loss

results = model.track(
    source=VIDEO_PATH,
    tracker="bytetrack.yaml",
    persist=True,
    stream=True,
    device=0,
    classes=[2, 3, 5, 7],
    conf=0.20,
    imgsz=1280,
    verbose=False
)

for result in results:

    frame_number += 1
    current_time = frame_number / fps

    # Current frame's vehicles inside ROI
    vehicles_inside = {}

    boxes = result.boxes

    if boxes is not None and boxes.id is not None:

        coordinates = boxes.xyxy.cpu().numpy()
        track_ids = boxes.id.cpu().numpy().astype(int)
        classes = boxes.cls.cpu().numpy().astype(int)

        for box, track_id, class_id in zip(
            coordinates, track_ids, classes
        ):

            x1, y1, x2, y2 = box

            # Bottom-centre of bounding box
            center_x = int((x1 + x2) / 2)
            center_y = int((y1 + y2) / 2)
            bottom_y = int(y2)
           # Check whether vehicle is inside ROI
            inside = cv2.pointPolygonTest(
                roi_polygon,
                (center_x, bottom_y),
                False
            )
            if inside >= 0:
                vehicles_inside[track_id] = class_id
                # Record first entry time
                if track_id not in first_seen:
                    first_seen[track_id] = current_time

                # Update last detected time
                last_seen[track_id] = current_time
                # Calculate vehicle movement
                current_center = (center_x, center_y)
                if track_id not in previous_centers:
                    previous_centers[track_id] = current_center
                    stationary_since[track_id] = current_time

                else:
                    previous_center = previous_centers[track_id]
                    dx = current_center[0] - previous_center[0]
                    dy = current_center[1] - previous_center[1]

                    movement = (dx**2 + dy**2)**0.5

                    if movement > MOVE_THRESHOLD:
                        stationary_since[track_id] = current_time
                    previous_centers[track_id] = current_center
    # Remove expired tracking records
    for track_id in list(last_seen.keys()):

        if current_time - last_seen[track_id] > TRACK_TIMEOUT:
            first_seen.pop(track_id, None)
            last_seen.pop(track_id, None)
            previous_centers.pop(track_id, None)
            stationary_since.pop(track_id, None)


    # Calculate stationary vehicles
    stationary_count = 0

    for track_id in vehicles_inside:

        stationary_duration = current_time - stationary_since[track_id]

        if stationary_duration >= STATIONARY_THRESHOLD:
            stationary_count += 1


    # Calculate dwell time
    long_stay_count = 0

    for track_id in vehicles_inside:

        dwell_time = current_time - first_seen[track_id]

        if dwell_time >= WAITING_THRESHOLD:
            long_stay_count += 1


    # Count vehicle categories
    counts = {
        "Car": 0,
        "Motorcycle": 0,
        "Bus": 0,
        "Truck": 0
    }

    for class_id in vehicles_inside.values():
        counts[vehicle_names[class_id]] += 1

    total = len(vehicles_inside)


    # Draw annotations
    frame = result.plot()

    # Display total vehicles
    cv2.putText(
        frame,
        f"Vehicles inside station: {total}",
        (50, 70),
        cv2.FONT_HERSHEY_SIMPLEX,
        1.2,
        (0, 255, 255),
        3
    )

    # Display long-stay vehicles
    cv2.putText(
        frame,
        f"Long-stay vehicles: {long_stay_count}",
        (50, 120),
        cv2.FONT_HERSHEY_SIMPLEX,
        1.2,
        (0, 255, 0),
        3
    )

    # Display stationary vehicles
    cv2.putText(
        frame,
        f"Stationary vehicles: {stationary_count}",
        (50, 170),
        cv2.FONT_HERSHEY_SIMPLEX,
        1.2,
        (255, 0, 0),
        3
    )

    # Draw ROI boundary
    cv2.polylines(
        frame,
        [roi_polygon],
        True,
        (0, 255, 0),
        4
    )


    # Write processed frame
    writer.write(frame)

    # Print occupancy every 30 frames
    if frame_number % 30 == 0:
        print(
            f"Frame {frame_number} | "
            f"Cars: {counts['Car']} | "
            f"Motorcycles: {counts['Motorcycle']} | "
            f"Buses: {counts['Bus']} | "
            f"Trucks: {counts['Truck']} | "
            f"Total: {total} | "
            f"Stationary: {stationary_count}"
        )

writer.release()

print("\nROI processing completed!")
print("Output saved as roi_output.mp4")