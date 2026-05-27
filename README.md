# Prisma Start Guide

Use these commands to start Prisma in this project.

## 1) Start the database

docker compose up -d db

## 2) Run Prisma migrations

npx prisma migrate dev

## 3) Optional: open Prisma Studio

npx prisma studio

## Important

- Do not use: npx prisma dev
- Use: npx prisma migrate dev

## Database URL

Set this in .env:

DATABASE_URL="postgresql://tfitter:tfitter@localhost:5432/tfitter"
