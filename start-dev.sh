#!/bin/bash

# Start backend server on port 3000
NODE_ENV=development tsx server/index.ts &

# Wait a moment for backend to start
sleep 2

# Start frontend dev server on port 5000
npx vite
