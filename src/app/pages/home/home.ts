import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  http = inject(HttpClient);
  question: string = '';
  category: string = '';
  options: string[] = [];
  correctAnswer: string = '';

  correctScore = 0;
  askedCount = 0;
  totalQuestion = 10;

  selectedOption: string | null = null;
  resultMessage = '';
  quizFinished = false;
  isLoading = false;
  isCheckingAnswer = false;
  sessionToken: string = '';

  ngOnInit() {
    this.getSessionToken();
  }

  // Get session token to prevent rate limiting
  getSessionToken() {
    this.isLoading = true;
    this.http
      .get<any>('https://opentdb.com/api_token.php?command=request')
      .subscribe({
        next: (res) => {
          this.sessionToken = res.token;
          console.log('Session token obtained:', this.sessionToken);
          this.loadQuestion();
        },
        error: (error) => {
          console.error('Error getting token:', error);
          // Try without token
          this.loadQuestion();
        }
      });
  }

  // HTML Decode function to handle encoded characters
  htmlDecode(text: string): string {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    return doc.documentElement.textContent || text;
  }

  loadQuestion() {
    this.isLoading = true;
    this.resultMessage = '';
    
    const url = this.sessionToken 
      ? `https://opentdb.com/api.php?amount=1&token=${this.sessionToken}`
      : 'https://opentdb.com/api.php?amount=1';

    this.http
      .get<any>(url)
      .subscribe({
        next: (res) => {
          // Check if token expired or no results
          if (res.response_code === 3 || res.response_code === 4) {
            console.log('Token expired, getting new token...');
            this.getSessionToken();
            return;
          }

          const data = res.results[0];

          // Decode HTML entities
          this.question = this.htmlDecode(data.question);
          this.category = this.htmlDecode(data.category);
          this.correctAnswer = this.htmlDecode(data.correct_answer);

          // Decode incorrect answers
          const incorrect = data.incorrect_answers.map((ans: string) => 
            this.htmlDecode(ans)
          );
          const allOptions = [...incorrect];

          // Randomly insert correct answer
          allOptions.splice(
            Math.floor(Math.random() * (incorrect.length + 1)),
            0,
            this.correctAnswer
          );

          this.options = allOptions;
          this.selectedOption = null;
          this.isLoading = false;
          this.isCheckingAnswer = false;
        },
        error: (error) => {
          console.error('Error loading question:', error);
          this.isLoading = false;
          
          if (error.status === 429) {
            this.resultMessage = '⏳ Too many requests. Waiting 5 seconds...';
            setTimeout(() => {
              this.loadQuestion();
            }, 5000);
          } else {
            this.resultMessage = '❌ Failed to load question. Please try again.';
          }
        }
      });
  }

  selectOption(option: string) {
    if (!this.isCheckingAnswer) {
      this.selectedOption = option;
    }
  }

  checkAnswer() {
    if (!this.selectedOption) {
      this.resultMessage = '❗ Please select an answer.';
      return;
    }

    this.isCheckingAnswer = true;

    // Compare decoded strings
    if (this.selectedOption.trim() === this.correctAnswer.trim()) {
      this.correctScore++;
      this.resultMessage = '✅ Correct Answer!';
    } else {
      this.resultMessage = `❌ Incorrect! Correct Answer: ${this.correctAnswer}`;
    }

    this.askedCount++;

    if (this.askedCount === this.totalQuestion) {
      setTimeout(() => {
        this.quizFinished = true;
        this.isCheckingAnswer = false;
      }, 1500);
    } else {
      setTimeout(() => {
        this.loadQuestion();
      }, 2000);
    }
  }

  playAgain() {
    this.correctScore = 0;
    this.askedCount = 0;
    this.quizFinished = false;
    this.resultMessage = '';
    this.getSessionToken();
  }

  getOptionLabel(index: number): string {
    return String.fromCharCode(65 + index);
  }

  getAccuracy(): number {
    return Math.round((this.correctScore / this.totalQuestion) * 100);
  }
}