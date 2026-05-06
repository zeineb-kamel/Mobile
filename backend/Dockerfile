FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5001
ENV PYTHONIOENCODING=utf-8
ENV MONGO_URI=mongodb://mongo:27017/freelancehub
CMD ["python", "run.py"]
