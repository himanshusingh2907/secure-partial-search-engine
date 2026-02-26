# 🔐 Secure Partial Search Engine

A production-style backend API implementing **searchable encryption** using an **n-gram blind indexing strategy** to enable secure partial search over encrypted MongoDB data.

This project demonstrates how to store sensitive fields encrypted while still supporting efficient partial search queries without exposing plaintext data.

---

## 🚀 Features

- AES-256 encryption for sensitive fields
- Blind index generation using 4-gram hashing
- Partial search over encrypted data
- MongoDB multikey indexing
- Duplicate gram removal optimization
- Truncated hash compression (storage optimized)
- Bulk seeding support for large datasets
- Pagination and relevance scoring

---

## 🏗 Architecture Overview

### 1️⃣ Encryption Layer
Sensitive fields (name, business name, address, city, phone, email) are encrypted using AES-256 before storing in MongoDB.

### 2️⃣ Blind Index (Searchable Encryption)
Instead of storing plaintext for search:
- Text is split into 4-grams
- Each gram is hashed using HMAC-SHA256
- Hash is truncated for storage efficiency
- Stored in `global_index` array
- MongoDB multikey index enables fast lookup

### 3️⃣ Search Flow
1. Query text → converted to 4-grams
2. Grams hashed using same blind index logic
3. MongoDB `$in` query on indexed hashes
4. Results ranked by number of matching grams
5. Encrypted fields decrypted before response

---

## 🛠 Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- Native Node Crypto Module

---

## 📂 Project Structure
