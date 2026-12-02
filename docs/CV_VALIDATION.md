# FuelFlow AI – Computer Vision Validation Report

## 1. Objective

The objective of this validation is to evaluate the performance of the vehicle detection and tracking module used in FuelFlow AI.

The evaluation focuses on vehicle detection, ROI-based counting, tracking consistency and stationary vehicle identification.

## 2. Testing Environment

| Parameter | Details |
|---|---|
| Detection Model | YOLO11 Small |
| Tracking Algorithm | ByteTrack |
| Video Processing | OpenCV |
| Programming Language | Python |
| Hardware | NVIDIA RTX 3050 6GB |
| Input | Petrol station CCTV footage |
| Vehicle Classes | Car, Motorcycle, Bus, Truck |

## 3. Functional Testing

The following functionality has been implemented and tested:

| Test Case | Expected Behaviour | Status |
|---|---|---|
| Vehicle detection | Detect supported vehicle classes | Passed at prototype level |
| Object tracking | Maintain tracking IDs across frames | Implemented; further validation required |
| ROI identification | Identify vehicles inside the configured ROI | Implemented |
| Vehicle counting | Calculate vehicles inside the ROI | Tested |
| Stationary detection | Identify vehicles remaining relatively stationary | Tested experimentally |
| Backend communication | Send observations through HTTP POST | Passed |
| Database storage | Store CV observations in PostgreSQL | Passed |
| Previously tested; retest required after credential rotation

## 4. Initial Integration Test Results

One successful integration test produced the following observation:

| Parameter | Observed Value |
|---|---:|
| Station ID | 1 |
| Vehicle Count | 11 |
| Stationary Vehicle Count | 4 |
| Observation ID | 14 |

This observation demonstrates successful data transmission from the Python computer vision service to the Express backend and storage in PostgreSQL. The values represent experimental ROI observations and do not establish detection accuracy or actual queue length.

## 5. Detection Accuracy Evaluation

To evaluate detection accuracy, manually count vehicles in selected video frames and compare them with the model's output.

Record the results below after testing:

| Test | Manual Count | YOLO Count | Correct Detections | Missed Detections | False Detections |
|---|---:|---:|---:|---:|---:|
| Test 1 | Pending | Pending | Pending | Pending | Pending |
| Test 2 | Pending | Pending | Pending | Pending | Pending |
| Test 3 | Pending | Pending | Pending | Pending | Pending |

### Evaluation Metrics

**Precision**

Precision measures how many detected vehicles are actually vehicles.

Precision = TP / (TP + FP)

**Recall**

Recall measures how many actual vehicles are successfully detected.

Recall = TP / (TP + FN)

Where:

- TP = True Positives
- FP = False Positives
- FN = False Negatives

Accuracy percentages will be calculated only after collecting reliable ground-truth observations.

## 6. Tracking Validation

Tracking validation should examine:

1. Whether the same vehicle retains its tracking ID across consecutive frames.
2. Whether tracking IDs change unnecessarily.
3. Whether vehicles are tracked correctly when partially hidden.
4. Whether vehicles entering and leaving the ROI are handled correctly.

**Current status:** Tracking is implemented using ByteTrack. Quantitative tracking performance has not yet been established.

## 7. Stationary Vehicle Validation

The system uses vehicle movement and stationary duration to classify vehicles as stationary.

Validation should examine:

- Whether moving vehicles are incorrectly classified as stationary.
- Whether stationary vehicles are correctly identified.
- Whether temporary detection loss affects stationary classification.
- Whether the configured movement tolerance and duration threshold are appropriate.

**Current status:** Implemented experimentally; requires further validation.

## 8. Testing Limitations

1. The initial input was a mobile recording of a petrol station CCTV monitor rather than an original DVR/NVR export.
2. Recording quality and perspective may affect detection.
3. Occlusion and overlapping vehicles may affect tracking.
4. A single ROI cannot distinguish queue areas from pump and entrance areas.
5. Stationary vehicle count does not directly represent queue length.
6. Actual queue waiting time has not been validated.
7.The computer vision service currently uses a configured station ID rather than dynamically identifying the petrol station from the video source.
8.Offline video replay uses video timestamps for observation intervals, which may differ from real-world elapsed time.

## 9. Future Validation Work

- Test using original CCTV footage.
- Compare model detections against manually annotated frames.
- Evaluate precision and recall.
- Examine tracking ID consistency.
- Tune ROI boundaries and stationary detection thresholds.
- Test under different lighting and traffic conditions.
- Evaluate performance on longer video sequences.
-Test using live RTSP CCTV streams.
-Evaluate vehicle counting consistency across multiple ROIs.
-Compare stationary vehicle observations with manually verified vehicle movement.
-Evaluate performance under different camera angles and resolutions.

## 10. Conclusion

The FuelFlow AI Computer Vision module has demonstrated vehicle detection, tracking, ROI-based counting and successful integration with the backend and PostgreSQL database.

However, quantitative detection accuracy and real-world queue estimation performance remain to be evaluated.

Further testing with reliable CCTV footage and manually verified ground-truth data is necessary before production deployment.