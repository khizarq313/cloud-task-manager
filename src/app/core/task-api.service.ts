import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { firebaseDatabaseUrl } from './firebase.config';
import { TaskItem, TaskPayload } from './task.model';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  async getTasks(): Promise<TaskItem[]> {
    const token = await this.authService.getIdToken();
    const user = this.authService.currentUser();

    if (!user) {
      throw new Error('You must be signed in before loading tasks.');
    }

    const response = await firstValueFrom(
      this.http.get<Record<string, TaskPayload> | null>(
        `${this.userTaskUrl(user.uid)}.json?auth=${token}`
      )
    );

    return Object.entries(response ?? {})
      .map(([id, task]) => ({ id, ...task }))
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  async createTask(input: Pick<TaskItem, 'title' | 'notes'>): Promise<void> {
    const token = await this.authService.getIdToken();
    const user = this.authService.currentUser();

    if (!user) {
      throw new Error('You must be signed in before creating tasks.');
    }

    const now = new Date().toISOString();
    const payload: TaskPayload = {
      title: input.title.trim(),
      notes: input.notes.trim(),
      completed: false,
      createdAt: now,
      updatedAt: now
    };

    await firstValueFrom(
      this.http.post(`${this.userTaskUrl(user.uid)}.json?auth=${token}`, payload)
    );
  }

  async updateTask(taskId: string, updates: Partial<Omit<TaskPayload, 'createdAt'>>): Promise<void> {
    const token = await this.authService.getIdToken();
    const user = this.authService.currentUser();

    if (!user) {
      throw new Error('You must be signed in before updating tasks.');
    }

    await firstValueFrom(
      this.http.patch(`${this.userTaskUrl(user.uid)}/${taskId}.json?auth=${token}`, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
    );
  }

  async deleteTask(taskId: string): Promise<void> {
    const token = await this.authService.getIdToken();
    const user = this.authService.currentUser();

    if (!user) {
      throw new Error('You must be signed in before deleting tasks.');
    }

    await firstValueFrom(
      this.http.delete(`${this.userTaskUrl(user.uid)}/${taskId}.json?auth=${token}`)
    );
  }

  private userTaskUrl(userId: string): string {
    return `${firebaseDatabaseUrl}/users/${userId}/tasks`;
  }
}
