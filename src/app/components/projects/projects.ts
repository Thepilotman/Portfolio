import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Project {
  title: string;
  description: string;
  image: string;
  tags: string[];
  demoLink?: string;
  githubLink?: string;
  featured: boolean;
}

@Component({
  selector: 'app-projects',
  imports: [CommonModule],
  templateUrl: './projects.html',
  styleUrl: './projects.scss'
})
export class ProjectsComponent {
  projects: Project[] = [
    {
      title: 'AI Chatbot Platform',
      description: 'Built an intelligent chatbot using NLP and transformers that handles customer queries with 95% accuracy. Deployed on AWS with scalable architecture.',
      image: 'chatbot',
      tags: ['NLP', 'Transformers', 'Python', 'AWS'],
      demoLink: '#',
      githubLink: '#',
      featured: true
    },
    {
      title: 'Computer Vision System',
      description: 'Developed a real-time object detection system using YOLO and OpenCV for automated quality control in manufacturing.',
      image: 'vision',
      tags: ['Computer Vision', 'YOLO', 'OpenCV', 'TensorFlow'],
      demoLink: '#',
      githubLink: '#',
      featured: true
    },
    {
      title: 'Predictive Analytics Dashboard',
      description: 'Created a machine learning pipeline for sales forecasting with interactive dashboards, improving prediction accuracy by 40%.',
      image: 'analytics',
      tags: ['ML', 'Data Science', 'Python', 'Scikit-learn'],
      demoLink: '#',
      githubLink: '#',
      featured: false
    },
    {
      title: 'Neural Style Transfer App',
      description: 'Built a web application that applies artistic styles to images using deep learning and convolutional neural networks.',
      image: 'style',
      tags: ['Deep Learning', 'CNN', 'PyTorch', 'Flask'],
      demoLink: '#',
      githubLink: '#',
      featured: false
    },
    {
      title: 'Sentiment Analysis Tool',
      description: 'Developed a sentiment analysis system for social media monitoring using BERT and real-time data processing.',
      image: 'sentiment',
      tags: ['NLP', 'BERT', 'Python', 'Real-time'],
      demoLink: '#',
      githubLink: '#',
      featured: false
    },
    {
      title: 'Recommendation Engine',
      description: 'Implemented a collaborative filtering recommendation system that increased user engagement by 60%.',
      image: 'recommend',
      tags: ['ML', 'Collaborative Filtering', 'Python', 'TensorFlow'],
      demoLink: '#',
      githubLink: '#',
      featured: false
    }
  ];
}
