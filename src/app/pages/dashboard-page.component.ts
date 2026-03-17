import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { TaskApiService } from '../core/task-api.service';
import { TaskItem } from '../core/task.model';

type TaskFilter = 'all' | 'active' | 'done';

@Component({
  selector: 'app-dashboard-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss'
})
export class DashboardPageComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly taskApiService = inject(TaskApiService);

  protected readonly tasks = signal<TaskItem[]>([]);
  protected readonly title = signal('');
  protected readonly notes = signal('');
  protected readonly isLoading = signal(true);
  protected readonly isSaving = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly filter = signal<TaskFilter>('all');
  protected readonly editingTaskId = signal<string | null>(null);

  protected readonly visibleTasks = computed(() => {
    const currentFilter = this.filter();

    return this.tasks().filter((task) => {
      if (currentFilter === 'active') {
        return !task.completed;
      }

      if (currentFilter === 'done') {
        return task.completed;
      }

      return true;
    });
  });

  protected readonly completedCount = computed(
    () => this.tasks().filter((task) => task.completed).length
  );

  protected readonly userLabel = computed(() => {
    const email = this.authService.currentUser()?.email ?? '';
    return email.split('@')[0] || 'member';
  });

  async ngOnInit(): Promise<void> {
    await this.loadTasks();
  }

  protected async saveTask(): Promise<void> {
    this.errorMessage.set('');

    if (!this.title().trim()) {
      this.errorMessage.set('Task title is required.');
      return;
    }

    this.isSaving.set(true);

    try {
      if (this.editingTaskId()) {
        await this.taskApiService.updateTask(this.editingTaskId()!, {
          title: this.title().trim(),
          notes: this.notes().trim()
        });
      } else {
        await this.taskApiService.createTask({
          title: this.title(),
          notes: this.notes()
        });
      }

      this.resetForm();
      await this.loadTasks();
    } catch (error: unknown) {
      this.errorMessage.set(this.readableError(error, 'Unable to save your task.'));
    } finally {
      this.isSaving.set(false);
    }
  }

  protected editTask(task: TaskItem): void {
    this.editingTaskId.set(task.id);
    this.title.set(task.title);
    this.notes.set(task.notes);
  }

  protected async toggleTask(task: TaskItem): Promise<void> {
    try {
      await this.taskApiService.updateTask(task.id, {
        completed: !task.completed
      });
      await this.loadTasks();
    } catch (error: unknown) {
      this.errorMessage.set(this.readableError(error, 'Unable to update task status.'));
    }
  }

  protected async removeTask(taskId: string): Promise<void> {
    try {
      await this.taskApiService.deleteTask(taskId);
      await this.loadTasks();
    } catch (error: unknown) {
      this.errorMessage.set(this.readableError(error, 'Unable to delete this task.'));
    }
  }

  protected setFilter(nextFilter: TaskFilter): void {
    this.filter.set(nextFilter);
  }

  protected cancelEdit(): void {
    this.resetForm();
  }

  protected async signOut(): Promise<void> {
    await this.authService.signOut();
    await this.router.navigateByUrl('/auth');
  }

  private async loadTasks(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const tasks = await this.taskApiService.getTasks();
      this.tasks.set(tasks);
    } catch (error: unknown) {
      this.errorMessage.set(this.readableError(error, 'Unable to load tasks.'));
    } finally {
      this.isLoading.set(false);
    }
  }

  private resetForm(): void {
    this.editingTaskId.set(null);
    this.title.set('');
    this.notes.set('');
  }

  private readableError(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const firebaseError = this.extractFirebaseError(error.error);

      if (firebaseError.includes('permission_denied')) {
        return 'Database permission denied. Recheck your Realtime Database rules and database URL.';
      }

      if (error.status === 404) {
        return 'Realtime Database URL looks incorrect. Open Firebase Console and copy the exact database URL.';
      }

      if (firebaseError) {
        return firebaseError;
      }
    }

    const message = error instanceof Error ? error.message : fallback;

    if (message.includes('permission_denied')) {
      return 'Database rules blocked the request. Recheck your Realtime Database rules.';
    }

    if (message.includes('network')) {
      return 'Network error. Check your connection and try again.';
    }

    return message || fallback;
  }

  private extractFirebaseError(errorBody: unknown): string {
    if (typeof errorBody === 'string') {
      return errorBody;
    }

    if (
      typeof errorBody === 'object' &&
      errorBody !== null &&
      'error' in errorBody &&
      typeof (errorBody as { error: unknown }).error === 'string'
    ) {
      return (errorBody as { error: string }).error;
    }

    return '';
  }
}
