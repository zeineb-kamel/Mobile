import sys
sys.path.insert(0, 'D:\\oussema\\zeineb\\Freelance\\backend')

import os
os.environ['PYTHONIOENCODING'] = 'utf-8'

from app import create_app
import database
from werkzeug.security import generate_password_hash
from bson import ObjectId
from datetime import datetime, timedelta
import random

app = create_app()
db = database.db

with app.app_context():
    collections = ['users', 'gigs', 'offers', 'proposals', 'messages', 'products', 'orders', 'categories']
    for col in collections:
        result = db[col].delete_many({})
        print(f"  Cleared {col}: {result.deleted_count} documents removed")

    now = datetime.utcnow()

    # ── Categories ──────────────────────────────────────────────────────
    categories_data = [
        {'name': 'Web Development', 'icon': '🌐', 'type': 'gig'},
        {'name': 'Mobile Development', 'icon': '📱', 'type': 'gig'},
        {'name': 'Design', 'icon': '🎨', 'type': 'gig'},
        {'name': 'Writing', 'icon': '✍️', 'type': 'gig'},
        {'name': 'Marketing', 'icon': '📈', 'type': 'gig'},
        {'name': 'AI / Machine Learning', 'icon': '🤖', 'type': 'gig'},
        {'name': 'Data Science', 'icon': '📊', 'type': 'gig'},
        {'name': 'Video / Photo', 'icon': '🎬', 'type': 'gig'},
    ]
    for c in categories_data:
        c['created_at'] = now
    cat_ids = []
    for c in categories_data:
        cat_ids.append(db.categories.insert_one(c).inserted_id)
    print(f"  Created {len(categories_data)} categories")

    # ── Users ───────────────────────────────────────────────────────────
    password_hash_admin = generate_password_hash('admin123')

    admin_id = db.users.insert_one({
        'email': 'admin@freelancehub.com',
        'password_hash': password_hash_admin,
        'full_name': 'Admin FreelanceHub',
        'role': 'admin',
        'status': 'active',
        'bio': 'Platform administrator',
        'skills': [],
        'phone': '+216 71 000 000',
        'avatar_url': '',
        'created_at': now,
        'updated_at': now,
    }).inserted_id
    print(f"  Created admin: admin@freelancehub.com / admin123")

    freelancers = [
        {
            'email': 'ahmed.benali@email.com',
            'password_hash': generate_password_hash('password123'),
            'full_name': 'Ahmed Ben Ali',
            'role': 'freelancer',
            'status': 'active',
            'bio': 'Full-stack developer with 5+ years of experience building scalable web applications. Expert in Python, Flask, and React. Passionate about clean code and great user experiences.',
            'skills': ['Python', 'Flask', 'MongoDB', 'Docker', 'React', 'JavaScript', 'PostgreSQL'],
            'phone': '+216 21 123 456',
            'avatar_url': '',
        },
        {
            'email': 'sarra.mejri@email.com',
            'password_hash': generate_password_hash('password123'),
            'full_name': 'Sarra Mejri',
            'role': 'freelancer',
            'status': 'active',
            'bio': 'Creative UI/UX designer specializing in mobile applications. I transform complex ideas into intuitive, beautiful interfaces. Proficient in Figma, Adobe XD, and design systems.',
            'skills': ['UI/UX Design', 'Figma', 'Adobe XD', 'Web Design', 'Prototyping', 'Design Systems'],
            'phone': '+216 22 345 678',
            'avatar_url': '',
        },
        {
            'email': 'mohamed.khemiri@email.com',
            'password_hash': generate_password_hash('password123'),
            'full_name': 'Mohamed Khemiri',
            'role': 'freelancer',
            'status': 'active',
            'bio': 'Mobile app developer with over 10 apps published on App Store and Google Play. Experienced in React Native, Flutter, and Ionic. I build cross-platform apps that users love.',
            'skills': ['React Native', 'Flutter', 'Ionic', 'Angular', 'TypeScript', 'Firebase'],
            'phone': '+216 23 456 789',
            'avatar_url': '',
        },
        {
            'email': 'nour.bensalem@email.com',
            'password_hash': generate_password_hash('password123'),
            'full_name': 'Nour Ben Salem',
            'role': 'freelancer',
            'status': 'active',
            'bio': 'AI engineer passionate about building intelligent solutions. Specialized in Natural Language Processing, Computer Vision, and Deep Learning. MSc in Data Science from ENSIT.',
            'skills': ['AI/ML', 'Python', 'TensorFlow', 'NLP', 'Computer Vision', 'PyTorch', 'Scikit-learn'],
            'phone': '+216 24 567 890',
            'avatar_url': '',
        },
    ]

    client_users = [
        {
            'email': 'hela.trabelsi@email.com',
            'password_hash': generate_password_hash('password123'),
            'full_name': 'Hela Trabelsi',
            'role': 'client',
            'status': 'active',
            'bio': 'Product manager with 8 years of experience in digital product development. Looking for talented freelancers to bring ideas to life.',
            'skills': ['Product Management', 'Agile', 'Scrum', 'Business Analysis'],
            'phone': '+216 25 678 901',
            'avatar_url': '',
        },
        {
            'email': 'karim.jlassi@email.com',
            'password_hash': generate_password_hash('password123'),
            'full_name': 'Karim Jlassi',
            'role': 'client',
            'status': 'active',
            'bio': 'Entrepreneur and startup founder. Building innovative solutions for the Tunisian and African market.',
            'skills': ['Entrepreneurship', 'Startup Strategy', 'Business Development', 'Leadership'],
            'phone': '+216 26 789 012',
            'avatar_url': '',
        },
    ]

    all_users_data = freelancers + client_users
    user_ids = {}
    for u in all_users_data:
        u['created_at'] = now
        u['updated_at'] = now
        uid = db.users.insert_one(u).inserted_id
        user_ids[u['full_name']] = uid
        print(f"  Created user: {u['full_name']} ({u['email']}) [{u['role']}]")

    admin_ids_map = {'Admin FreelanceHub': admin_id}

    # ── Gigs ────────────────────────────────────────────────────────────
    gigs_data = [
        {
            'freelancer_name': 'Ahmed Ben Ali',
            'title': 'Build a REST API with Flask',
            'description': 'I will build a complete RESTful API using Flask and MongoDB. Includes authentication, CRUD operations, input validation, error handling, and comprehensive API documentation. Perfect for your web or mobile app backend.',
            'price': 500,
            'tags': ['Flask', 'Python', 'API', 'MongoDB', 'Backend'],
            'category': 'Web Development',
        },
        {
            'freelancer_name': 'Sarra Mejri',
            'title': 'Mobile App UI Design',
            'description': 'Professional UI/UX design for your mobile application. I will create pixel-perfect screens, interactive prototypes, and a comprehensive design system. Includes Figma source files and design guidelines.',
            'price': 350,
            'tags': ['UI/UX', 'Figma', 'Mobile', 'Design', 'Prototype'],
            'category': 'Design',
        },
        {
            'freelancer_name': 'Mohamed Khemiri',
            'title': 'Full React Native App',
            'description': 'End-to-end React Native mobile application development. From concept to App Store/Play Store deployment. Includes push notifications, offline support, and real-time updates.',
            'price': 2000,
            'tags': ['React Native', 'Mobile', 'iOS', 'Android', 'Full Stack'],
            'category': 'Mobile Development',
        },
        {
            'freelancer_name': 'Nour Ben Salem',
            'title': 'Chatbot with AI',
            'description': 'Custom AI-powered chatbot using NLP and machine learning. Supports multiple languages, contextual conversations, and integrates with popular messaging platforms (WhatsApp, Telegram, Facebook Messenger).',
            'price': 1500,
            'tags': ['AI', 'Chatbot', 'NLP', 'Python', 'Machine Learning'],
            'category': 'AI / Machine Learning',
        },
        {
            'freelancer_name': 'Sarra Mejri',
            'title': 'Logo Design & Branding',
            'description': 'Unique and memorable logo design for your brand. Includes multiple concepts, color variations, vector files, and a complete brand identity guide. Let us build your brand together.',
            'price': 200,
            'tags': ['Logo', 'Branding', 'Design', 'Vector', 'Creative'],
            'category': 'Design',
        },
        {
            'freelancer_name': 'Ahmed Ben Ali',
            'title': 'Data Analysis Dashboard',
            'description': 'Interactive data analysis and visualization dashboard built with Python and modern web technologies. Includes data cleaning, statistical analysis, charts, and export functionality.',
            'price': 800,
            'tags': ['Python', 'Data Analysis', 'Dashboard', 'Visualization', 'Analytics'],
            'category': 'Data Science',
        },
    ]

    gig_ids = []
    for g in gigs_data:
        gig_data = {
            'freelancer_id': user_ids[g['freelancer_name']],
            'title': g['title'],
            'description': g['description'],
            'price': g['price'],
            'tags': g['tags'],
            'category': g['category'],
            'status': 'approved',
            'created_at': now - timedelta(days=random.randint(1, 30)),
            'updated_at': now - timedelta(days=random.randint(0, 5)),
        }
        gid = db.gigs.insert_one(gig_data).inserted_id
        gig_ids.append(gid)
        print(f"  Created gig: {g['title']} (${g['price']}) by {g['freelancer_name']}")

    # ── Offers ──────────────────────────────────────────────────────────
    offers_data = [
        {
            'client_name': 'Hela Trabelsi',
            'title': 'Build a Freelance Platform',
            'description': 'Looking for an experienced full-stack developer to build a freelance marketplace platform. Features: user profiles, gig management, messaging system, payment integration, and admin dashboard.',
            'budget': 5000,
            'deadline': '2026-08-15',
        },
        {
            'client_name': 'Hela Trabelsi',
            'title': 'Design an E-commerce Website',
            'description': 'Need a talented UI/UX designer to create a modern and user-friendly e-commerce website design. Must include product pages, cart, checkout flow, and admin panel.',
            'budget': 1500,
            'deadline': '2026-06-30',
        },
        {
            'client_name': 'Karim Jlassi',
            'title': 'AI-Powered Recommendation System',
            'description': 'Seeking an AI/ML expert to build a recommendation engine for our e-commerce platform. Should support collaborative filtering, content-based recommendations, and real-time personalization.',
            'budget': 3000,
            'deadline': '2026-09-01',
        },
    ]

    offer_ids = []
    for o in offers_data:
        offer_data = {
            'client_id': user_ids[o['client_name']],
            'title': o['title'],
            'description': o['description'],
            'budget': o['budget'],
            'deadline': o['deadline'],
            'status': 'open',
            'created_at': now - timedelta(days=random.randint(1, 15)),
            'updated_at': now - timedelta(days=random.randint(0, 3)),
        }
        oid = db.offers.insert_one(offer_data).inserted_id
        offer_ids.append(oid)
        print(f"  Created offer: {o['title']} (${o['budget']}) by {o['client_name']}")

    # ── Proposals ───────────────────────────────────────────────────────
    proposals_data = [
        {
            'freelancer_name': 'Ahmed Ben Ali',
            'offer_index': 0,
            'amount': 4500,
            'message': 'Hi Hela, I have extensive experience building marketplace platforms. I built a similar platform last year using Flask and React. I can complete this project within 8 weeks. Let me know if you would like to discuss further!',
            'status': 'pending',
        },
        {
            'freelancer_name': 'Nour Ben Salem',
            'offer_index': 2,
            'amount': 2800,
            'message': 'Hello Karim, I specialize in AI/ML recommendation systems. I have worked on similar projects using collaborative filtering and deep learning. I can deliver a production-ready solution in 6 weeks.',
            'status': 'pending',
        },
    ]

    for p in proposals_data:
        proposal_data = {
            'freelancer_id': user_ids[p['freelancer_name']],
            'offer_id': offer_ids[p['offer_index']],
            'amount': p['amount'],
            'message': p['message'],
            'status': p['status'],
            'created_at': now - timedelta(days=random.randint(1, 5)),
        }
        db.proposals.insert_one(proposal_data)
        print(f"  Created proposal: {p['freelancer_name']} -> {offers_data[p['offer_index']]['title']} (${p['amount']})")

    # ── Messages ────────────────────────────────────────────────────────
    messages_data = [
        {
            'from': 'Hela Trabelsi',
            'to': 'Ahmed Ben Ali',
            'content': 'Hi Ahmed, I saw your Flask API gig. I am looking for a backend developer for a new project. Are you available for a quick call this week?',
            'read': True,
        },
        {
            'from': 'Ahmed Ben Ali',
            'to': 'Hela Trabelsi',
            'content': 'Hi Hela, thank you for reaching out! Yes, I am available. How about Thursday at 10 AM? I can show you some of my previous work.',
            'read': True,
        },
        {
            'from': 'Hela Trabelsi',
            'to': 'Ahmed Ben Ali',
            'content': 'Thursday at 10 AM works perfectly. I will send you a Google Meet link. Looking forward to it!',
            'read': False,
        },
        {
            'from': 'Karim Jlassi',
            'to': 'Nour Ben Salem',
            'content': 'Hi Nour, I am impressed by your AI/ML profile. I have an offer for an AI recommendation system that might interest you. Check it out!',
            'read': False,
        },
        {
            'from': 'Ahmed Ben Ali',
            'to': 'Sarra Mejri',
            'content': 'Hey Sarra, I am working on a new project and need some design help. Are you taking new clients?',
            'read': True,
        },
        {
            'from': 'Sarra Mejri',
            'to': 'Ahmed Ben Ali',
            'content': 'Yes, I am! I would love to collaborate. Send me the details and I will give you a quote.',
            'read': True,
        },
        {
            'from': 'Hela Trabelsi',
            'to': 'Mohamed Khemiri',
            'content': 'Hi Mohamed, we are looking for a React Native developer for our startup app. Would you be interested?',
            'read': False,
        },
    ]

    for m in messages_data:
        message_data = {
            'sender_id': user_ids[m['from']],
            'receiver_id': user_ids[m['to']],
            'content': m['content'],
            'read': m['read'],
            'created_at': now - timedelta(days=random.randint(1, 10), hours=random.randint(0, 23)),
        }
        db.messages.insert_one(message_data)
        print(f"  Created message: {m['from']} -> {m['to']}")

    # ── Digital Products ────────────────────────────────────────────────
    products_data = [
        {
            'seller_name': 'Ahmed Ben Ali',
            'title': 'Flask Starter Kit v2.0',
            'description': 'A production-ready Flask starter kit with MongoDB integration, JWT authentication, role-based access control, file upload handling, and a complete project structure. Includes Docker configuration and deployment scripts.',
            'price': 49.99,
            'version': '2.0',
            'license_type': 'MIT',
            'tags': ['Flask', 'Python', 'Starter', 'Boilerplate', 'Docker'],
        },
        {
            'seller_name': 'Ahmed Ben Ali',
            'title': 'React Component Library',
            'description': 'A comprehensive collection of reusable React components including forms, modals, tables, charts, navigation, and more. Built with TypeScript and fully customizable. Perfect for speeding up your web development.',
            'price': 79.99,
            'version': '1.5',
            'license_type': 'MIT',
            'tags': ['React', 'Components', 'UI', 'TypeScript', 'Library'],
        },
        {
            'seller_name': 'Nour Ben Salem',
            'title': 'AI Model: Text Classifier',
            'description': 'Pre-trained text classification model capable of categorizing text into 20+ categories. Supports English, French, and Arabic. Includes training pipeline, API wrapper, and deployment guide. Achieves 94% accuracy.',
            'price': 149.99,
            'version': '1.0',
            'license_type': 'Commercial',
            'tags': ['AI', 'NLP', 'Classification', 'Machine Learning', 'Python'],
        },
        {
            'seller_name': 'Sarra Mejri',
            'title': 'Mobile App UI Templates',
            'description': 'A set of 50+ beautifully designed mobile app UI templates for iOS and Android. Includes onboarding screens, dashboards, profile pages, settings, and more. Designed in Figma with auto-layout.',
            'price': 29.99,
            'version': '1.2',
            'license_type': 'Personal',
            'tags': ['UI', 'Templates', 'Figma', 'Mobile', 'Design'],
        },
    ]

    for p in products_data:
        product_data = {
            'seller_id': user_ids[p['seller_name']],
            'title': p['title'],
            'description': p['description'],
            'price': p['price'],
            'version': p['version'],
            'license_type': p['license_type'],
            'tags': p['tags'],
            'file_url': '',
            'status': 'approved',
            'created_at': now - timedelta(days=random.randint(1, 20)),
            'updated_at': now - timedelta(days=random.randint(0, 10)),
        }
        db.products.insert_one(product_data)
        print(f"  Created product: {p['title']} (${p['price']}) by {p['seller_name']}")

    # ── Summary ─────────────────────────────────────────────────────────
    print()
    print("=" * 60)
    print("  SEED COMPLETE")
    print("=" * 60)
    for col in collections:
        count = db[col].count_documents({})
        print(f"  {col:15s}: {count}")
    print("=" * 60)
    print("  Login credentials:")
    print("  Admin:     admin@freelancehub.com / admin123")
    print("  Freelancer: ahmed.benali@email.com / password123")
    print("  Client:    hela.trabelsi@email.com / password123")
    print("=" * 60)
