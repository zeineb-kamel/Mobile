"""Entry point for running the Flask application."""
import os
os.environ['PYTHONIOENCODING'] = 'utf-8'

from app import create_app

app = create_app()

if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5001)
