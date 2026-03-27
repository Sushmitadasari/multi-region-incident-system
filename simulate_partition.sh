#!/bin/bash

echo "Creating incident..."
INC=$(curl -s -X POST localhost:3001/incidents \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","severity":"HIGH"}')

ID=$(echo $INC | jq -r '.id')

sleep 5

echo "Updating in US..."
curl -X PUT localhost:3001/incidents/$ID \
  -H "Content-Type: application/json" \
  -d '{"status":"ACK","vector_clock":{"us":1,"eu":0,"apac":0}}'

echo "Updating in EU..."
curl -X PUT localhost:3002/incidents/$ID \
  -H "Content-Type: application/json" \
  -d '{"status":"CRITICAL","vector_clock":{"us":1,"eu":0,"apac":0}}'

sleep 5

echo "Fetching from EU..."
curl localhost:3002/incidents/$ID