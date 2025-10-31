import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private http = inject(HttpClient);

  goal: string = '';
  plan: any = null;
  selectedQuiz: any = null;
  quizScore: number | null = null;
  loading: boolean = false;

  generatePlan() {
    if (!this.goal) {
      return;
    }

    this.loading = true;
    this.plan = null;

    this.http.post('http://localhost:3001/api/generate-plan', { goal: this.goal })
      .subscribe({
        next: (response) => {
          this.plan = response;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error generating plan:', error);
          this.loading = false;
        }
      });
  }

  calculateProgress() {
    if (!this.plan) {
      return 0;
    }

    const totalTasks = this.plan.weeks.reduce((acc: number, week: any) => acc + week.tasks.length, 0);
    const completedTasks = this.plan.weeks.reduce((acc: number, week: any) => {
      return acc + week.tasks.filter((task: any) => task.completed).length;
    }, 0);

    return totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  }

  selectQuiz(quiz: any) {
    this.selectedQuiz = quiz;
    this.quizScore = null;
  }

  submitQuiz() {
    if (!this.selectedQuiz) {
      return;
    }

    let score = 0;
    for (const question of this.selectedQuiz.questions) {
      if (question.selectedAnswer === question.answer) {
        score++;
      }
    }
    this.quizScore = (score / this.selectedQuiz.questions.length) * 100;
  }
}
