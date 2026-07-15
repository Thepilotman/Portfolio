import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Skill {
  name: string;
  level: number;
  category: string;
  icon: string;
}

@Component({
  selector: 'app-skills',
  imports: [CommonModule],
  templateUrl: './skills.html',
  styleUrl: './skills.scss'
})
export class SkillsComponent {
  skills: Skill[] = [
    { name: 'Python', level: 95, category: 'Languages', icon: '🐍' },
    { name: 'AngularJs', level: 80, category: 'Languages', icon: '🅰️' },
    { name: 'TensorFlow', level: 90, category: 'Frameworks', icon: '🔥' },
    { name: 'PyTorch', level: 88, category: 'Frameworks', icon: '⚡' },
    { name: 'Machine Learning', level: 92, category: 'AI/ML', icon: '🤖' },
    { name: 'Deep Learning', level: 90, category: 'AI/ML', icon: '🧠' },
    { name: 'NLP', level: 85, category: 'AI/ML', icon: '💬' },
    { name: 'Computer Vision', level: 87, category: 'AI/ML', icon: '👁️' },
    { name: 'Data Science', level: 88, category: 'Data', icon: '📊' },
    { name: 'SQL & NoSQL', level: 85, category: 'Data', icon: '💾' },
    { name: 'Docker', level: 80, category: 'Tools', icon: '🐳' },
    { name: 'Git', level: 90, category: 'Tools', icon: '📦' },
    { name: 'AWS/Cloud', level: 82, category: 'Tools', icon: '☁️' }
  ];

  selectedCategory: string = 'All';
  categories: string[] = ['All', 'AI/ML', 'Frameworks', 'Languages', 'Data', 'Tools'];

  get filteredSkills(): Skill[] {
    if (this.selectedCategory === 'All') {
      return this.skills;
    }
    return this.skills.filter(skill => skill.category === this.selectedCategory);
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
  }
}