# FuelFlow AI – Computer Vision Integration

## 1. Overview

The Computer Vision (CV) module of FuelFlow AI is designed to detect and track vehicles within a petrol station's designated Region of Interest (ROI).

The system processes video footage, identifies vehicles, tracks their movement and calculates vehicle occupancy and stationary vehicle counts.

The detected information is transmitted to the Node.js backend and stored in PostgreSQL for retrieval by other application components.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| Python | CV service implementation |
| YOLO11 Small | Vehicle detection |
| ByteTrack | Vehicle tracking |
| OpenCV | Video processing and ROI handling |
| Node.js | Backend communication |
| Express.js | REST API |
| PostgreSQL | Observation storage |

## 3. Computer Vision Workflow

The CV processing pipeline consists of the following stages:

1. Video Input – Reads petrol station video footage.
2. Vehicle Detection – YOLO identifies supported vehicle classes.
3. Object Tracking – ByteTrack maintains tracking IDs across video frames.
4. ROI Identification – Checks whether detected vehicles are inside the configured ROI.
5. Vehicle Counting – Calculates the number of vehicles currently inside the ROI.
6. Stationary Vehicle Calculation – Identifies vehicles that remain relatively stationary for a configured duration.
7. Data Transmission – Sends observation data to the backend API.

## 4. Vehicle Detection and Tracking

YOLO11 Small is used to detect the following vehicle classes:

- Cars
- Motorcycles
- Buses
- Trucks

ByteTrack is used to maintain tracking IDs across frames.

This helps the system track individual detected vehicles instead of treating every video frame as an entirely new detection.

## 5. ROI-Based Vehicle Counting

A Region of Interest (ROI) is defined within the video frame.

Only vehicles whose designated tracking point falls inside this region are considered for the occupancy calculation.

The current implementation calculates:

- Total vehicles inside the ROI.
- Vehicles classified as stationary inside the ROI.

**Important:** These values represent ROI occupancy. They are not yet validated petrol station queue counts or waiting-time estimates.

## 6. Python-to-Backend Integration

The Python CV service communicates with the Node.js backend using an HTTP POST request.

### API Details

- Method: POST
- Endpoint: `/api/cv/observations`
- Authentication: `x-cv-token` header
- Content Type: `application/json`

### Observation Data

The API accepts:

- `station_id`
- `vehicle_count`
- `stationary_count`

The backend validates the received values and checks whether the specified station exists before inserting the observation into PostgreSQL.

## 7. Database Integration

A PostgreSQL table named `cv_observations` stores the CV observations.

### Table Structure

| Column | Description |
|---|---|
| id | Unique observation identifier |
| station_id | Associated petrol station |
| vehicle_count | Number of vehicles inside the ROI |
| stationary_count | Number of stationary vehicles |
| captured_at | Observation timestamp |

A foreign key connects `station_id` to the `stations` table.

An index on station ID and observation timestamp supports efficient retrieval of recent observations.
stationary_count must not exceed vehicle_count.
Negative counts are rejected through database constraints.
captured_at is automatically generated using the PostgreSQL timestamp default.

## 8. Retrieving the Latest Observation

A GET API retrieves the latest CV observation for a specified station.

### API Details

- Method: GET
- Endpoint: `/api/stations/:stationId/cv-observations/latest`
- Authentication: JWT Bearer Token

### Example

`GET /api/stations/1/cv-observations/latest`

### Sample Response

```json
{
  "success": true,
  "station_id": 1,
  "station_name": "HP Petrol Station",
  "latest_observation": {
    "id": 2,
    "vehicle_count": 10,
    "stationary_count": 3,
    "captured_at": "2026-12-02T15:52:34.475Z"
  }
}
```

If no observation exists for a valid station, `latest_observation` is returned as `null`.

## 9. Authentication and Security

Two authentication mechanisms are used:

**CV Service Authentication**
- The Python service uses a dedicated CV API token.
- The backend validates the token through the `x-cv-token` request header.

**Application User Authentication**
- The GET observation endpoint uses JWT authentication.
- Authenticated application users can retrieve station observations.

Sensitive tokens and database credentials must be stored in environment variables and must never be committed to the public repository.
The current implementation verifies JWT authentication but does not yet enforce station-specific authorization or role-based access restrictions.

## 10. Integration Testing

The following integration tests have been successfully performed:

| Test | Result |
|---|---|
| Python CV processing | Successful |
| Vehicle observation generation | Successful |
| CV token authentication | Successful |
| Python-to-Express POST request | Successful |
| Express-to-PostgreSQL insertion | Successful |
| JWT authentication for GET API | Successful |
| Latest observation retrieval | Successful |

### Tested Observation

- Station: HP Petrol Station
- Station ID: 1
- Vehicle count: 11
- Stationary vehicle count: 4
- Observation ID: 14

These values demonstrate successful data transmission and retrieval. They do not establish detection accuracy.

## 11. Current Limitations

1. Vehicle-count accuracy requires further validation using original petrol station CCTV footage.
2. Stationary vehicle detection is experimental.
3. ROI occupancy does not directly represent queue length.
4. Actual queue waiting time is not currently calculated or validated.
5. A single ROI cannot distinguish vehicles entering, waiting for fuel and leaving the station.
6. Frontend integration is pending.
7.The current CV service uses a configured station ID rather than dynamically identifying the station associated with the video source.
## 12. Future Improvements
Improve vehicle detection accuracy using original CCTV footage.
Introduce separate ROIs for entrance, queue and fuel dispensing areas.
Improve stationary vehicle classification.
Develop queue-length estimation using vehicle tracking.
Integrate real-time camera streams.
Introduce station-specific authorization.
Integrate CV observations with the station recommendation system.