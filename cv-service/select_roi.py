import cv2
import json

VIDEO_PATH = "traffic_sample.mp4"

cap = cv2.VideoCapture(VIDEO_PATH)

ret, frame = cap.read()

if not ret:
    print("Error: Could not read video.")
    cap.release()
    exit()

cap.release()

# Resize frame for easier selection
display_width = 1200
scale = display_width / frame.shape[1]

display_height = int(frame.shape[0] * scale)

display_frame = cv2.resize(
    frame,
    (display_width, display_height)
)

points = []

def mouse_callback(event, x, y, flags, param):

    if event == cv2.EVENT_LBUTTONDOWN:

        points.append((x, y))

        cv2.circle(display_frame, (x, y), 5, (0, 255, 0), -1)

        if len(points) > 1:
            cv2.line(
                display_frame,
                points[-2],
                points[-1],
                (0, 255, 0),
                2
            )

        cv2.imshow("Select Queue Area", display_frame)

cv2.namedWindow("Select Queue Area")
cv2.setMouseCallback("Select Queue Area", mouse_callback)

print("Click the corners of the queue area.")
print("Press ENTER when finished.")
print("Press R to reset points.")
print("Press Q to quit.")

while True:

    cv2.imshow("Select Queue Area", display_frame)

    key = cv2.waitKey(1) & 0xFF

    if key == 13:  # Enter
        break

    elif key == ord('r'):
        points.clear()
        display_frame = cv2.resize(
            frame,
            (display_width, display_height)
        )

    elif key == ord('q'):
        points.clear()
        break

cv2.destroyAllWindows()

if len(points) < 3:
    print("At least 3 points are required.")
    exit()

# Convert resized coordinates to original video coordinates
original_points = [
    [int(x / scale), int(y / scale)]
    for x, y in points
]

with open("roi_coordinates.json", "w") as file:
    json.dump(original_points, file, indent=4)

print("\nROI coordinates saved:")
print(original_points)