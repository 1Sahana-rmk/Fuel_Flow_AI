from ultralytics import YOLO

# Load YOLO11 Nano model
model = YOLO("yolo11n.pt")

# Store unique tracking IDs
vehicle_ids = {
    "car": set(),
    "motorcycle": set(),
    "bus": set(),
    "truck": set()
}

# Map YOLO class IDs to vehicle names
class_names = {
    2: "car",
    3: "motorcycle",
    5: "bus",
    7: "truck"
}

# Process video with tracking
results = model.track(
    source="traffic_sample.mp4",
    tracker="bytetrack.yaml",
    persist=True,
    stream=True,
    device=0,
    classes=[2, 3, 5, 7],
    conf=0.35,
    save=True
)

# Process every frame
for result in results:

    boxes = result.boxes

    # Check whether tracking IDs exist
    if boxes is None or boxes.id is None:
        continue

    ids = boxes.id.cpu().tolist()
    classes = boxes.cls.cpu().tolist()

    # Collect unique vehicle IDs
    for track_id, class_id in zip(ids, classes):

        vehicle_name = class_names.get(int(class_id))

        if vehicle_name:
            vehicle_ids[vehicle_name].add(int(track_id))


# Display final results
print("\n========== VEHICLE COUNT ==========")

total = 0

for vehicle, ids in vehicle_ids.items():

    count = len(ids)

    print(f"{vehicle.capitalize()}: {count}")

    total += count

print("-----------------------------------")
print(f"Total unique tracked vehicles: {total}")
print("===================================")