# 🌍 Multi-Region Incident Management System with Vector Clocks

## 📌 Overview

This project implements a distributed backend system across multiple regions (**US, EU, APAC**) to manage incidents with **causal consistency** using **vector clocks**. Each region operates independently with its own database and asynchronously replicates updates to other regions.

---

## 🎯 Objective

To simulate a real-world distributed system that:

* Handles concurrent updates across regions
* Maintains causal ordering without relying on physical clocks
* Detects and resolves conflicts
* Ensures eventual consistency

---

## 🏗️ Architecture

* **3 Region Services**: region-us, region-eu, region-apac
* **3 Databases**: PostgreSQL (one per region)
* **Communication**: Asynchronous HTTP-based replication
* **Consistency Model**: Eventual Consistency using Vector Clocks

Each service:

* Maintains its own state
* Periodically replicates updates to peers
* Resolves conflicts using vector clock comparison

---

## 🧠 Vector Clock Logic

A vector clock is a map:

```
{ "us": 1, "eu": 0, "apac": 0 }
```

### Operations:

* **Increment**: Local region increments its counter on update
* **Compare**:

  * BEFORE → stale update (rejected)
  * AFTER → valid update
  * CONCURRENT → conflict detected
* **Merge**: Element-wise maximum of clocks

---

## 📡 API Endpoints

### 1. Create Incident

```
POST /incidents
```

Creates a new incident with initial vector clock.

---

### 2. Update Incident

```
PUT /incidents/{id}
```

* Requires vector_clock
* Rejects stale updates (409)
* Increments local clock

---

### 3. Get Incident

```
GET /incidents/{id}
```

---

### 4. Replication (Internal)

```
POST /internal/replicate
```

Handles inter-region data synchronization.

---

### 5. Resolve Conflict

```
POST /incidents/{id}/resolve
```

Resolves conflicts and updates vector clock.

---

## 🔄 Replication Strategy

* Periodic background worker
* Sends updates via HTTP to peer regions
* Idempotent (safe for retries)
* Handles:

  * network failures
  * duplicate messages
  * partial updates

---

## ⚔️ Conflict Handling

* Concurrent updates detected via vector clocks
* System sets:

```
version_conflict = true
```

* Manual resolution endpoint provided

---

## 🧪 Testing

### Start System

```
docker-compose up --build
```

### Create Incident

```
curl -X POST http://localhost:3001/incidents \
-H "Content-Type: application/json" \
-d '{"title":"Test","severity":"HIGH"}'
```

### Update Incident

```
curl -X PUT http://localhost:3001/incidents/{id} \
-H "Content-Type: application/json" \
-d '{"status":"ACK","vector_clock":{"us":1,"eu":0,"apac":0}}'
```

### Stale Update (Expected 409)

```
curl -X PUT ...
```

---

## 🌐 Ports

| Region | Port |
| ------ | ---- |
| US     | 3001 |
| EU     | 3002 |
| APAC   | 3003 |

---

## 📦 Tech Stack

* Node.js (Express)
* PostgreSQL
* Docker & Docker Compose
* REST APIs

---

## ⚠️ Failure Handling

Handled scenarios:

* Network partitions
* Duplicate replication
* Service crashes
* Stale updates
* Concurrent updates

---

## 🚀 Scalability Considerations

* Direct HTTP replication → simple but not scalable
* Can be improved using:

  * Message queues (Kafka)
  * Gossip protocols
  * Sharding

---

## ❗ Limitations

* Vector clock size grows with regions
* Manual conflict resolution required
* No total ordering of events

---

## 🔮 Future Improvements

* Automated conflict resolution (CRDTs, LWW)
* Message queue-based replication
* Authentication for internal APIs
* Monitoring & logging

---

## 🎤 Key Learnings

* Distributed system design
* Vector clocks & causality
* Conflict detection & resolution
* Eventual consistency
* Docker-based orchestration

---

## 🏁 Conclusion

This project demonstrates how distributed systems maintain consistency across regions without relying on synchronized clocks. By using vector clocks, it ensures correct ordering of events and robust conflict handling.
