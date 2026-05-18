FROM python:3.11-slim

WORKDIR /app

# Install dependencies first for caching
COPY pyproject.toml ./
RUN pip install --no-cache-dir .

# Copy source
COPY src src

# Re-install to register the entry point with source in place
RUN pip install --no-cache-dir -e .

CMD ["cascade-agents"]
