import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { RunningSessionService } from './running-session.service';
import { RunningSession } from '../models/running-session.model';

describe('RunningSessionService', () => {
  let service: RunningSessionService;
  let localStorageMock: { [key: string]: string };

  const createTestSession = (session: Omit<RunningSession, 'id' | 'createdAt'>): Omit<RunningSession, 'id' | 'createdAt'> => session;

  const defaultTestSession: Omit<RunningSession, 'id' | 'createdAt'> = {
    distance: 5.0,
    minutes: 30,
    seconds: 0,
    feeling: 'Good',
    date: '2024-01-15'
  };

  beforeEach(() => {
    // Reset localStorage mock
    localStorageMock = {};
    
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key: string) => localStorageMock[key] || null),
        setItem: vi.fn((key: string, value: string) => {
          localStorageMock[key] = value;
        }),
        removeItem: vi.fn((key: string) => {
          delete localStorageMock[key];
        }),
        clear: vi.fn(() => {
          localStorageMock = {};
        })
      },
      writable: true,
      configurable: true
    });

    // Mock console.error to avoid noise in tests
    vi.spyOn(console, 'error').mockImplementation(() => {});

    TestBed.configureTestingModule({});
    service = TestBed.inject(RunningSessionService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('constructor', () => {
    it('should initialize with empty sessions array when localStorage is empty', () => {
      expect(service.sessions()).toEqual([]);
      expect(service.totalSessions()).toBe(0);
    });

    it('should load sessions from localStorage on initialization', () => {
      const testSessions: RunningSession[] = [
        {
          id: 'test-id-1',
          ...createTestSession({ ...defaultTestSession, distance: 5.0 }),
          createdAt: 1000
        },
        {
          id: 'test-id-2',
          ...createTestSession({ ...defaultTestSession, distance: 3.5 }),
          createdAt: 2000
        }
      ];
      localStorageMock['running-sessions'] = JSON.stringify(testSessions);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({});
      const newService = TestBed.inject(RunningSessionService);
      expect(newService.sessions()).toEqual(testSessions);
      expect(newService.totalSessions()).toBe(2);
    });
  });

  describe('sessions', () => {
    it('should return current sessions array', () => {
      expect(service.sessions()).toEqual([]);
      
      service.addSession(createTestSession(defaultTestSession));
      expect(service.sessions().length).toBe(1);
    });
  });

  describe('totalSessions', () => {
    it('should return 0 when no sessions exist', () => {
      expect(service.totalSessions()).toBe(0);
    });

    it('should return correct count when sessions exist', () => {
      service.addSession(createTestSession(defaultTestSession));
      service.addSession(createTestSession(defaultTestSession));
      service.addSession(createTestSession(defaultTestSession));

      expect(service.totalSessions()).toBe(3);
    });

    it('should update reactively when sessions are added', () => {
      expect(service.totalSessions()).toBe(0);

      service.addSession(createTestSession(defaultTestSession));
      expect(service.totalSessions()).toBe(1);

      service.addSession(createTestSession(defaultTestSession));
      expect(service.totalSessions()).toBe(2);
    });

    it('should update reactively when sessions are deleted', () => {
      service.addSession(createTestSession(defaultTestSession));
      service.addSession(createTestSession(defaultTestSession));
      expect(service.totalSessions()).toBe(2);

      const sessions = service.sessions();
      service.deleteSession(sessions[0].id);
      expect(service.totalSessions()).toBe(1);
    });
  });

  describe('totalDistance', () => {
    it('should return 0 when no sessions exist', () => {
      expect(service.totalDistance()).toBe(0);
    });

    it('should sum all session distances correctly', () => {
      service.addSession(createTestSession({ ...defaultTestSession, distance: 5.0 }));
      service.addSession(createTestSession({ ...defaultTestSession, distance: 3.5 }));
      service.addSession(createTestSession({ ...defaultTestSession, distance: 2.0 }));

      expect(service.totalDistance()).toBe(10.5);
    });

    it('should update reactively when sessions are added', () => {
      expect(service.totalDistance()).toBe(0);

      service.addSession(createTestSession({ ...defaultTestSession, distance: 5.0 }));
      expect(service.totalDistance()).toBe(5.0);

      service.addSession(createTestSession({ ...defaultTestSession, distance: 3.5 }));
      expect(service.totalDistance()).toBe(8.5);
    });

    it('should update reactively when sessions are deleted', () => {
      service.addSession(createTestSession({ ...defaultTestSession, distance: 5.0 }));
      service.addSession(createTestSession({ ...defaultTestSession, distance: 3.5 }));
      expect(service.totalDistance()).toBe(8.5);

      const sessions = service.sessions();
      service.deleteSession(sessions[0].id);
      expect(service.totalDistance()).toBe(3.5);
    });
  });

  describe('addSession', () => {
    it('should add a new session with generated id', () => {
      service.addSession(createTestSession(defaultTestSession));
      
      const sessions = service.sessions();
      expect(sessions.length).toBe(1);
      expect(sessions[0].id).toBeDefined();
      expect(typeof sessions[0].id).toBe('string');
      expect(sessions[0].id.length).toBeGreaterThan(0);
    });

    it('should add a new session with createdAt timestamp', () => {
      const beforeTime = Date.now();
      service.addSession(createTestSession(defaultTestSession));
      const afterTime = Date.now();

      const sessions = service.sessions();
      expect(sessions[0].createdAt).toBeGreaterThanOrEqual(beforeTime);
      expect(sessions[0].createdAt).toBeLessThanOrEqual(afterTime);
    });

    it('should include all provided session properties', () => {
      const sessionData = createTestSession({
        distance: 7.5,
        minutes: 45,
        seconds: 30,
        feeling: 'Great',
        date: '2024-02-20'
      });

      service.addSession(sessionData);

      const sessions = service.sessions();
      expect(sessions[0].distance).toBe(7.5);
      expect(sessions[0].minutes).toBe(45);
      expect(sessions[0].seconds).toBe(30);
      expect(sessions[0].feeling).toBe('Great');
      expect(sessions[0].date).toBe('2024-02-20');
    });

    it('should update sessions signal with new session', () => {
      const initialCount = service.sessions().length;
      service.addSession(createTestSession(defaultTestSession));
      
      expect(service.sessions().length).toBe(initialCount + 1);
    });

    it('should save sessions to localStorage after adding', () => {
      service.addSession(createTestSession(defaultTestSession));
      
      expect(window.localStorage.setItem).toHaveBeenCalled();
      const stored = localStorageMock['running-sessions'];
      expect(stored).toBeDefined();
      
      const parsed = JSON.parse(stored);
      expect(parsed.length).toBe(1);
    });

    it('should maintain existing sessions when adding new one', () => {
      service.addSession(createTestSession({ ...defaultTestSession, distance: 5.0 }));
      const firstSession = service.sessions()[0];

      service.addSession(createTestSession({ ...defaultTestSession, distance: 3.5 }));
      
      const sessions = service.sessions();
      expect(sessions.length).toBe(2);
      expect(sessions[0].id).toBe(firstSession.id);
      expect(sessions[0].distance).toBe(5.0);
      expect(sessions[1].distance).toBe(3.5);
    });
  });

  describe('deleteSession', () => {
    it('should remove session by id from sessions array', () => {
      service.addSession(createTestSession(defaultTestSession));
      service.addSession(createTestSession(defaultTestSession));
      
      const sessions = service.sessions();
      const idToDelete = sessions[0].id;
      
      service.deleteSession(idToDelete);
      
      const updatedSessions = service.sessions();
      expect(updatedSessions.length).toBe(1);
      expect(updatedSessions.find(s => s.id === idToDelete)).toBeUndefined();
    });

    it('should update sessions signal after deletion', () => {
      service.addSession(createTestSession(defaultTestSession));
      const sessions = service.sessions();
      const initialCount = sessions.length;
      
      service.deleteSession(sessions[0].id);
      
      expect(service.sessions().length).toBe(initialCount - 1);
    });

    it('should save sessions to localStorage after deletion', () => {
      service.addSession(createTestSession(defaultTestSession));
      const sessions = service.sessions();
      
      // Clear previous calls
      vi.clearAllMocks();
      
      service.deleteSession(sessions[0].id);
      
      expect(window.localStorage.setItem).toHaveBeenCalled();
      const stored = localStorageMock['running-sessions'];
      const parsed = JSON.parse(stored);
      expect(parsed.length).toBe(0);
    });

    it('should not throw error when deleting non-existent id', () => {
      service.addSession(createTestSession(defaultTestSession));
      const initialCount = service.sessions().length;
      
      expect(() => {
        service.deleteSession('non-existent-id');
      }).not.toThrow();
      
      expect(service.sessions().length).toBe(initialCount);
    });

    it('should maintain other sessions when deleting one', () => {
      service.addSession(createTestSession({ ...defaultTestSession, distance: 5.0 }));
      service.addSession(createTestSession({ ...defaultTestSession, distance: 3.5 }));
      service.addSession(createTestSession({ ...defaultTestSession, distance: 2.0 }));
      
      const sessions = service.sessions();
      const idToDelete = sessions[1].id;
      const remainingIds = [sessions[0].id, sessions[2].id];
      
      service.deleteSession(idToDelete);
      
      const updatedSessions = service.sessions();
      expect(updatedSessions.length).toBe(2);
      expect(updatedSessions.map(s => s.id)).toEqual(expect.arrayContaining(remainingIds));
    });

    it('should handle deleting from empty array gracefully', () => {
      expect(() => {
        service.deleteSession('any-id');
      }).not.toThrow();
      
      expect(service.sessions().length).toBe(0);
    });
  });

  describe('loadFromStorage', () => {
    it('should parse and load sessions from localStorage', () => {
      const testSessions: RunningSession[] = [
        {
          id: 'test-1',
          ...createTestSession({ ...defaultTestSession, distance: 5.0 }),
          createdAt: 1000
        },
        {
          id: 'test-2',
          ...createTestSession({ ...defaultTestSession, distance: 3.5 }),
          createdAt: 2000
        }
      ];
      localStorageMock['running-sessions'] = JSON.stringify(testSessions);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({});
      const newService = TestBed.inject(RunningSessionService);
      const loaded = newService.sessions();
      
      expect(loaded.length).toBe(2);
      expect(loaded[0].id).toBe('test-1');
      expect(loaded[1].id).toBe('test-2');
    });

    it('should handle invalid JSON in localStorage gracefully', () => {
      localStorageMock['running-sessions'] = 'invalid-json{';

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({});
      const newService = TestBed.inject(RunningSessionService);
      expect(newService.sessions()).toEqual([]);
      expect(newService.totalSessions()).toBe(0);
      expect(console.error).toHaveBeenCalledWith(
        'Failed to load sessions from localStorage',
        expect.any(Error)
      );
    });

    it('should handle localStorage.getItem returning null', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue(null);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({});
      const newService = TestBed.inject(RunningSessionService);
      expect(newService.sessions()).toEqual([]);
    });
  });

  describe('saveToStorage', () => {
    it('should save sessions array as JSON to localStorage', () => {
      service.addSession(createTestSession({ ...defaultTestSession, distance: 5.0 }));
      service.addSession(createTestSession({ ...defaultTestSession, distance: 3.5 }));
      
      const stored = localStorageMock['running-sessions'];
      expect(stored).toBeDefined();
      
      const parsed = JSON.parse(stored);
      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed.length).toBe(2);
      expect(parsed[0].distance).toBe(5.0);
      expect(parsed[1].distance).toBe(3.5);
    });

    it('should propagate localStorage.setItem errors', () => {
      const setItemSpy = vi.spyOn(window.localStorage, 'setItem');
      setItemSpy.mockImplementation(() => {
        throw new Error('Storage quota exceeded');
      });

      // Service doesn't catch localStorage errors, so they propagate
      expect(() => {
        service.addSession(createTestSession(defaultTestSession));
      }).toThrow('Storage quota exceeded');
    });
  });

  describe('generateId', () => {
    it('should generate unique IDs', () => {
      service.addSession(createTestSession(defaultTestSession));
      service.addSession(createTestSession(defaultTestSession));
      service.addSession(createTestSession(defaultTestSession));

      const sessions = service.sessions();
      const ids = sessions.map(s => s.id);
      const uniqueIds = new Set(ids);
      
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should include timestamp in ID format', () => {
      service.addSession(createTestSession(defaultTestSession));
      const session = service.sessions()[0];
      
      // ID format: `${Date.now()}-${random}`
      const parts = session.id.split('-');
      expect(parts.length).toBeGreaterThan(1);
      
      const timestamp = parseInt(parts[0], 10);
      expect(timestamp).toBeGreaterThan(0);
      expect(timestamp).toBeLessThanOrEqual(Date.now());
    });

    it('should include random string in ID format', () => {
      service.addSession(createTestSession(defaultTestSession));
      const session = service.sessions()[0];
      
      // ID format: `${Date.now()}-${random}`
      const parts = session.id.split('-');
      expect(parts.length).toBeGreaterThan(1);
      
      // Random part should exist and have some length
      const randomPart = parts.slice(1).join('-');
      expect(randomPart.length).toBeGreaterThan(0);
    });

    it('should generate string IDs', () => {
      service.addSession(createTestSession(defaultTestSession));
      const session = service.sessions()[0];
      
      expect(typeof session.id).toBe('string');
    });
  });
});
