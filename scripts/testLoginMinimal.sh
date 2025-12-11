#!/usr/bin/env bash
# Quick test: login with only login and password
# Usage: ./scripts/testLoginMinimal.sh

URL="http://localhost:5000/api/users/login"

curl -v "$URL" \
  -H "Content-Type: application/json" \
  -d '{"login":"gauravpatil2369@gmail.com","password":"gp22220"}'
