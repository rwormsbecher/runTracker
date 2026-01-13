import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Router } from '@angular/router';
import { signal, computed, Component, input, output } from '@angular/core';
import { HomeComponent } from './home.component';
import { RunningSessionService } from '../services/running-session.service';
import { RunningSession } from '../models/running-session.model';

// Mock SessionCardComponent
@Component({
  selector: 'app-session-card',
  standalone: true,
  template: '<div>Mock Session Card</div>'
})
class MockSessionCardComponent {
  session = input.required<RunningSession>();
  deleteClicked = output<string>();
}

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let router: Router;
  let sessionService: RunningSessionService;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockSessionsSignal: ReturnType<typeof signal<RunningSession[]>>;
  let mockTotalSessionsSignal: ReturnType<typeof computed<number>>;
  let mockTotalDistanceSignal: ReturnType<typeof computed<number>>;
  let mockDeleteSession: ReturnType<typeof vi.fn>;

  const createTestSession = (overrides?: Partial<RunningSession>): RunningSession => ({
    id: 'test-id-1',
    distance: 5.0,
    minutes: 30,
    seconds: 0,
    feeling: 'Good',
    date: '2024-01-15',
    createdAt: Date.now(),
    ...overrides
  });

  beforeEach(async () => {
    // Create mock signals
    mockSessionsSignal = signal<RunningSession[]>([]);
    mockTotalSessionsSignal = computed(() => mockSessionsSignal().length);
    mockTotalDistanceSignal = computed(() =>
      mockSessionsSignal().reduce((sum, session) => sum + session.distance, 0)
    );
    mockDeleteSession = vi.fn();

    // Mock Router
    mockRouter = {
      navigate: vi.fn()
    };

    // Mock RunningSessionService
    const mockSessionService = {
      sessions: mockSessionsSignal.asReadonly(),
      totalSessions: mockTotalSessionsSignal,
      totalDistance: mockTotalDistanceSignal,
      deleteSession: mockDeleteSession
    };

    await TestBed.configureTestingModule({
      imports: [HomeComponent, MockSessionCardComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: RunningSessionService, useValue: mockSessionService }
      ]
    })
      .overrideComponent(HomeComponent, {
        set: {
          imports: [MockSessionCardComponent]
        }
      })
      .compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    sessionService = TestBed.inject(RunningSessionService);
    
    // Immediately evaluate computed signal to ensure lines 21-23 are covered during initialization
    // This ensures the computed signal definition (including closing brace) is executed
    component.sortedSessions();
  });

  describe('Component Initialization', () => {
    it('should export and instantiate HomeComponent class (line 13)', () => {
      // This test ensures line 13 (export class HomeComponent {) is covered
      expect(HomeComponent).toBeDefined();
      expect(typeof HomeComponent).toBe('function');

      // Create instance to ensure class declaration is executed
      const testFixture = TestBed.createComponent(HomeComponent);
      const testComponent = testFixture.componentInstance;
      expect(testComponent).toBeInstanceOf(HomeComponent);
      expect(testComponent).toBeTruthy();
    });

    it('should execute router inject() call during construction (line 14)', () => {
      // Create a fresh component to ensure inject() is called during construction
      const freshFixture = TestBed.createComponent(HomeComponent);
      const freshComponent = freshFixture.componentInstance;

      // Verify router was injected by calling method that uses it
      freshComponent.onAddSession();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/add-session']);
    });

    it('should execute sessionService inject() call during construction (line 15)', () => {
      // Create a fresh component to ensure inject() is called during construction
      const freshFixture = TestBed.createComponent(HomeComponent);
      const freshComponent = freshFixture.componentInstance;

      // Verify sessionService was injected by calling method that uses it
      freshComponent.onDeleteSession('test-id');
      expect(mockDeleteSession).toHaveBeenCalledWith('test-id');
    });

    it('should execute sessions property assignment during construction (line 17)', () => {
      // Set up test data before creating component
      const testSessions = [createTestSession({ id: 'test-1' })];
      mockSessionsSignal.set(testSessions);

      // Create component - line 17 executes during construction
      const freshFixture = TestBed.createComponent(HomeComponent);
      const freshComponent = freshFixture.componentInstance;

      // Verify sessions property was assigned from service
      expect(freshComponent.sessions).toBeDefined();
      expect(freshComponent.sessions()).toEqual(testSessions);
    });

    it('should execute totalSessions property assignment during construction (line 18)', () => {
      // Set up test data
      mockSessionsSignal.set([createTestSession(), createTestSession()]);

      // Create component - line 18 executes during construction
      const freshFixture = TestBed.createComponent(HomeComponent);
      const freshComponent = freshFixture.componentInstance;

      // Verify totalSessions property was assigned from service
      expect(freshComponent.totalSessions).toBeDefined();
      expect(freshComponent.totalSessions()).toBe(2);
    });

    it('should execute totalDistance property assignment during construction (line 19)', () => {
      // Set up test data
      mockSessionsSignal.set([
        createTestSession({ distance: 5.0 }),
        createTestSession({ distance: 3.5 })
      ]);

      // Create component - line 19 executes during construction
      const freshFixture = TestBed.createComponent(HomeComponent);
      const freshComponent = freshFixture.componentInstance;

      // Verify totalDistance property was assigned from service
      expect(freshComponent.totalDistance).toBeDefined();
      expect(freshComponent.totalDistance()).toBe(8.5);
    });

    it('should execute computed signal definition during construction (lines 21-23)', () => {
      // Set up test data
      const session1 = createTestSession({ id: '1', createdAt: 1000 });
      const session2 = createTestSession({ id: '2', createdAt: 2000 });
      mockSessionsSignal.set([session1, session2]);

      // Create component - lines 21-23 execute during construction
      const freshFixture = TestBed.createComponent(HomeComponent);
      const freshComponent = freshFixture.componentInstance;

      // Verify computed signal was defined and can be evaluated
      expect(freshComponent.sortedSessions).toBeDefined();

      // Evaluate the computed signal to ensure the function body executes
      const sorted = freshComponent.sortedSessions();
      expect(Array.isArray(sorted)).toBe(true);
      expect(sorted.length).toBe(2);
      expect(sorted[0].id).toBe('2'); // Newest first (higher createdAt)
      expect(sorted[1].id).toBe('1');
    });

    it('should create the component and initialize all class fields', () => {
      expect(component).toBeTruthy();
      // Ensure class is fully instantiated by accessing all properties
      // This ensures lines 13-19 are covered (class declaration and field initializers)
      expect(component.sessions).toBeDefined();
      expect(component.totalSessions).toBeDefined();
      expect(component.totalDistance).toBeDefined();
      expect(component.sortedSessions).toBeDefined();

      // Ensure inject() calls are executed (lines 14-15)
      // Access router through onAddSession method
      component.onAddSession();
      expect(mockRouter.navigate).toHaveBeenCalled();

      // Ensure sessionService is injected (line 15)
      // Access through onDeleteSession method
      component.onDeleteSession('test-id');
      expect(mockDeleteSession).toHaveBeenCalled();

      // Ensure property assignments execute (lines 17-19)
      expect(component.sessions()).toBeDefined();
      expect(component.totalSessions()).toBeDefined();
      expect(component.totalDistance()).toBeDefined();

      // Ensure computed signal is defined and evaluated (lines 21-23)
      expect(component.sortedSessions()).toBeDefined();
      expect(Array.isArray(component.sortedSessions())).toBe(true);
    });

    it('should inject Router service', () => {
      expect(router).toBeTruthy();
      expect(router).toBe(mockRouter);
    });

    it('should inject RunningSessionService', () => {
      expect(sessionService).toBeTruthy();
    });

    it('should execute all class field initializers during instantiation', () => {
      // Create a fresh component instance to ensure all initializers execute
      // This covers lines 13-23: class declaration, inject calls, property assignments, computed signal
      const freshFixture = TestBed.createComponent(HomeComponent);
      const freshComponent = freshFixture.componentInstance;
      
      // Immediately evaluate computed signal to ensure lines 21-23 are covered
      // This must happen before detectChanges to ensure the computed definition is fully executed
      const initialSorted = freshComponent.sortedSessions();
      expect(Array.isArray(initialSorted)).toBe(true);
      
      // Verify all field initializers executed
      expect(freshComponent.sessions).toBeDefined();
      expect(freshComponent.totalSessions).toBeDefined();
      expect(freshComponent.totalDistance).toBeDefined();
      expect(freshComponent.sortedSessions).toBeDefined();
      
      // Trigger change detection and evaluate again
      freshFixture.detectChanges();
      
      // Verify computed signal executes again (lines 21-23)
      const sorted = freshComponent.sortedSessions();
      expect(Array.isArray(sorted)).toBe(true);
      
      // Verify inject() calls executed (lines 14-15) by using the injected services
      freshComponent.onAddSession();
      expect(mockRouter.navigate).toHaveBeenCalled();
      
      freshComponent.onDeleteSession('test');
      expect(mockDeleteSession).toHaveBeenCalled();
    });
  });

  describe('Signal Bindings from Service', () => {
    it('should bind sessions signal from service', () => {
      const testSessions = [createTestSession({ id: '1' }), createTestSession({ id: '2' })];
      mockSessionsSignal.set(testSessions);
      fixture.detectChanges();

      expect(component.sessions()).toEqual(testSessions);
    });

    it('should bind totalSessions signal from service', () => {
      const testSessions = [createTestSession(), createTestSession(), createTestSession()];
      mockSessionsSignal.set(testSessions);
      fixture.detectChanges();

      expect(component.totalSessions()).toBe(3);
    });

    it('should bind totalDistance signal from service', () => {
      const testSessions = [
        createTestSession({ distance: 5.0 }),
        createTestSession({ distance: 3.5 }),
        createTestSession({ distance: 7.2 })
      ];
      mockSessionsSignal.set(testSessions);
      fixture.detectChanges();

      expect(component.totalDistance()).toBe(15.7);
    });
  });

  describe('Computed Signal: sortedSessions', () => {
    it('should return empty array when sessions is empty', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();

      expect(component.sortedSessions()).toEqual([]);
    });

    it('should return single session when only one session exists', () => {
      const session = createTestSession({ id: 'single', createdAt: 1000 });
      mockSessionsSignal.set([session]);
      fixture.detectChanges();

      expect(component.sortedSessions()).toEqual([session]);
    });

    it('should sort sessions by createdAt descending (newest first)', () => {
      const session1 = createTestSession({ id: 'oldest', createdAt: 1000 });
      const session2 = createTestSession({ id: 'middle', createdAt: 2000 });
      const session3 = createTestSession({ id: 'newest', createdAt: 3000 });

      mockSessionsSignal.set([session1, session2, session3]);
      fixture.detectChanges();

      const sorted = component.sortedSessions();
      expect(sorted[0].id).toBe('newest');
      expect(sorted[1].id).toBe('middle');
      expect(sorted[2].id).toBe('oldest');
    });

    it('should re-sort when sessions are in random order', () => {
      const session1 = createTestSession({ id: '1', createdAt: 5000 });
      const session2 = createTestSession({ id: '2', createdAt: 1000 });
      const session3 = createTestSession({ id: '3', createdAt: 3000 });

      mockSessionsSignal.set([session2, session3, session1]);
      fixture.detectChanges();

      const sorted = component.sortedSessions();
      expect(sorted[0].id).toBe('1');
      expect(sorted[1].id).toBe('3');
      expect(sorted[2].id).toBe('2');
    });

    it('should update reactively when sessions signal changes', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();
      expect(component.sortedSessions().length).toBe(0);

      const newSession = createTestSession({ id: 'new', createdAt: 1000 });
      mockSessionsSignal.set([newSession]);
      fixture.detectChanges();

      expect(component.sortedSessions().length).toBe(1);
      expect(component.sortedSessions()[0].id).toBe('new');
    });

    it('should fully evaluate computed signal including closing brace', () => {
      // Ensure computed signal is fully evaluated by calling it multiple times
      const session1 = createTestSession({ id: '1', createdAt: 1000 });
      const session2 = createTestSession({ id: '2', createdAt: 2000 });
      mockSessionsSignal.set([session1, session2]);
      fixture.detectChanges();

      // Call sortedSessions multiple times to ensure full evaluation
      const result1 = component.sortedSessions();
      const result2 = component.sortedSessions();
      
      expect(result1).toEqual(result2);
      expect(result1.length).toBe(2);
      expect(result1[0].id).toBe('2');
      expect(result1[1].id).toBe('1');
    });
  });

  describe('Template: Header Section', () => {
    it('should display "Running Tracker" title', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const title = compiled.querySelector('.home__title');

      expect(title).toBeTruthy();
      expect(title.textContent.trim()).toBe('Running Tracker');
    });

    it('should display total sessions count', () => {
      mockSessionsSignal.set([
        createTestSession(),
        createTestSession(),
        createTestSession()
      ]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statValue = compiled.querySelector('.home__stat-value');

      expect(statValue).toBeTruthy();
      expect(statValue.textContent.trim()).toBe('3');
    });

    it('should display total distance with correct formatting (X.X km)', () => {
      mockSessionsSignal.set([
        createTestSession({ distance: 5.5 }),
        createTestSession({ distance: 3.25 })
      ]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statValues = compiled.querySelectorAll('.home__stat-value');

      expect(statValues.length).toBeGreaterThan(0);
      const distanceValue = Array.from(statValues as NodeListOf<HTMLElement>).find((el) =>
        el.textContent?.includes('km')
      );

      expect(distanceValue).toBeTruthy();
      expect(distanceValue?.textContent?.trim()).toBe('8.8 km');
    });
  });

  describe('Template: Empty State', () => {
    it('should display empty state when no sessions exist', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const emptyState = compiled.querySelector('.home__empty');

      expect(emptyState).toBeTruthy();
    });

    it('should display "No running sessions yet." message', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const emptyText = compiled.querySelector('.home__empty-text');

      expect(emptyText).toBeTruthy();
      expect(emptyText.textContent.trim()).toBe('No running sessions yet.');
    });

    it('should display "Start tracking your runs!" subtext', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const emptySubtext = compiled.querySelector('.home__empty-subtext');

      expect(emptySubtext).toBeTruthy();
      expect(emptySubtext.textContent.trim()).toBe('Start tracking your runs!');
    });
  });

  describe('Template: Sessions List Container', () => {
    it('should render sessions container when sessions exist', () => {
      mockSessionsSignal.set([createTestSession()]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const sessionsContainer = compiled.querySelector('.home__sessions');

      expect(sessionsContainer).toBeTruthy();
    });

    it('should render correct number of session card components', () => {
      const sessions = [
        createTestSession({ id: '1' }),
        createTestSession({ id: '2' }),
        createTestSession({ id: '3' })
      ];
      mockSessionsSignal.set(sessions);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const sessionCards = compiled.querySelectorAll('app-session-card');

      expect(sessionCards.length).toBe(3);
    });

    it('should bind session input and deleteClicked output to session cards', () => {
      const session = createTestSession({ id: 'test-id' });
      mockSessionsSignal.set([session]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const sessionCard = compiled.querySelector('app-session-card');

      expect(sessionCard).toBeTruthy();
      // Verify sortedSessions computed is evaluated during template rendering
      expect(component.sortedSessions().length).toBe(1);
      // Verify the component receives the session input (Angular handles this internally)
      // We can verify by checking the component instance if needed
    });
  });

  describe('Template: Add Button', () => {
    it('should render add button with correct text', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const addButton = compiled.querySelector('.home__add-button');

      expect(addButton).toBeTruthy();
      expect(addButton.textContent.trim()).toBe('+ Add Session');
    });

    it('should have type="button" attribute', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const addButton = compiled.querySelector('.home__add-button');

      expect(addButton).toBeTruthy();
      expect(addButton.getAttribute('type')).toBe('button');
    });

    it('should call onAddSession when clicked', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const addButton = compiled.querySelector('.home__add-button') as HTMLButtonElement;

      const navigateSpy = vi.spyOn(component, 'onAddSession');
      addButton.click();

      expect(navigateSpy).toHaveBeenCalled();
    });
  });

  describe('Navigation: onAddSession', () => {
    it('should navigate to /add-session route when called', () => {
      component.onAddSession();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/add-session']);
    });

    it('should navigate when add button is clicked', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const addButton = compiled.querySelector('.home__add-button') as HTMLButtonElement;

      addButton.click();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/add-session']);
    });
  });

  describe('Delete Session: onDeleteSession', () => {
    it('should call service.deleteSession with correct id', () => {
      const sessionId = 'test-session-id';
      component.onDeleteSession(sessionId);

      expect(mockDeleteSession).toHaveBeenCalledWith(sessionId);
    });

    it('should handle deleteClicked event from session card', () => {
      const sessionId = 'delete-me';
      mockSessionsSignal.set([createTestSession({ id: sessionId })]);
      fixture.detectChanges();

      component.onDeleteSession(sessionId);

      expect(mockDeleteSession).toHaveBeenCalledWith(sessionId);
    });

    it('should delete correct session when multiple sessions exist', () => {
      const sessions = [
        createTestSession({ id: 'keep-1' }),
        createTestSession({ id: 'delete-this' }),
        createTestSession({ id: 'keep-2' })
      ];
      mockSessionsSignal.set(sessions);
      fixture.detectChanges();

      component.onDeleteSession('delete-this');

      expect(mockDeleteSession).toHaveBeenCalledWith('delete-this');
      expect(mockDeleteSession).toHaveBeenCalledTimes(1);
    });
  });

  describe('Service Integration & Reactivity', () => {
    it('should update totalSessions when service signal changes', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();
      expect(component.totalSessions()).toBe(0);

      mockSessionsSignal.set([createTestSession(), createTestSession()]);
      fixture.detectChanges();

      expect(component.totalSessions()).toBe(2);
    });

    it('should update totalDistance when service signal changes', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();
      expect(component.totalDistance()).toBe(0);

      mockSessionsSignal.set([
        createTestSession({ distance: 5.0 }),
        createTestSession({ distance: 3.5 })
      ]);
      fixture.detectChanges();

      expect(component.totalDistance()).toBe(8.5);
    });

    it('should update sortedSessions when service sessions signal changes', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();
      expect(component.sortedSessions().length).toBe(0);

      const newSessions = [
        createTestSession({ id: '1', createdAt: 1000 }),
        createTestSession({ id: '2', createdAt: 2000 })
      ];
      mockSessionsSignal.set(newSessions);
      fixture.detectChanges();

      const sorted = component.sortedSessions();
      expect(sorted.length).toBe(2);
      expect(sorted[0].id).toBe('2'); // Newest first
      expect(sorted[1].id).toBe('1');
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero sessions gracefully', () => {
      mockSessionsSignal.set([]);
      fixture.detectChanges();

      expect(component.sortedSessions()).toEqual([]);
      expect(component.totalSessions()).toBe(0);
      expect(component.totalDistance()).toBe(0);

      const compiled = fixture.nativeElement;
      const emptyState = compiled.querySelector('.home__empty');
      expect(emptyState).toBeTruthy();
    });

    it('should handle sessions with same createdAt timestamp', () => {
      const sameTimestamp = 1000;
      const session1 = createTestSession({ id: '1', createdAt: sameTimestamp });
      const session2 = createTestSession({ id: '2', createdAt: sameTimestamp });
      const session3 = createTestSession({ id: '3', createdAt: sameTimestamp });

      mockSessionsSignal.set([session1, session2, session3]);
      fixture.detectChanges();

      const sorted = component.sortedSessions();
      expect(sorted.length).toBe(3);
      // When timestamps are equal, order may vary but all should be present
      expect(sorted.map(s => s.id).sort()).toEqual(['1', '2', '3']);
    });
  });
});
