import { Component, ElementRef, EventEmitter, HostListener, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent, IconName } from '../icon/icon.component';
import { EditProfileModalComponent } from '../../../../iam/presentation/components/edit-profile-modal/edit-profile-modal.component';
import { I18nService } from '../../../services/i18n.service';
import { ThemeService } from '../../../services/theme.service';
import { AuthService } from '../../../../iam/application/auth.service';
import { SubscriptionsService } from '../../../../account/application/subscriptions.service';
import { AlertsStore } from '../../../../alerts/application/alerts.store';

interface NavItem {
  key: string;
  route: string;
  icon: IconName;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, IconComponent, EditProfileModalComponent],
  template: `
    <aside [class.open]="isOpen">
      <div class="aside-top">
        <div class="logo">
          <div class="logo-mark"><app-icon name="pulse" [size]="24"></app-icon></div>
          <div>Fami<span>Care</span><small>Cuidamos contigo</small></div>
        </div>
        <button class="aside-close" (click)="closeSidebar.emit()" aria-label="Cerrar menú">
          <app-icon name="close"></app-icon>
        </button>
      </div>

      <nav>
        @for (item of navItems; track item.route) {
          <button
            [routerLink]="item.route"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: item.route === '/' }"
            (click)="closeSidebar.emit()"
          >
            <app-icon [name]="item.icon"></app-icon>
            <span>{{ i18n.t(item.key) }}</span>
            @if (item.route === '/alerts' && alertsStore.pendingAlertsCount() > 0) {
              <b>{{ alertsStore.pendingAlertsCount() }}</b>
            }
          </button>
        }
      </nav>

      <div class="care-card">
        <span class="online-dot"></span>
        <strong>{{ i18n.t('status.operational') }}</strong>
        <p>{{ i18n.t('status.connected') }}</p>
      </div>

      <div class="sidebar-controls">
        <div class="ctrl-row">
          <span>{{ theme.isDark() ? i18n.t('theme.dark') : i18n.t('theme.light') }}</span>
          <label class="switch">
            <input type="checkbox" [checked]="theme.isDark()" (change)="theme.toggleTheme()" />
            <i></i>
          </label>
        </div>
        <div class="ctrl-row">
          <span>{{ i18n.t('lang.label') }}</span>
          <div class="lang-btn-group">
            <button [class.active]="i18n.currentLang() === 'es'" (click)="i18n.setLanguage('es')">
              ES
            </button>
            <button [class.active]="i18n.currentLang() === 'en'" (click)="i18n.setLanguage('en')">
              EN
            </button>
          </div>
        </div>
      </div>

      <div class="profile-menu-wrapper">
        @if (isProfileMenuOpen()) {
          <div class="profile-dropdown" role="menu">
            <button type="button" class="dropdown-item" (click)="handleEditProfile()">
              <app-icon name="user" [size]="16"></app-icon>
              <span>Editar perfil</span>
            </button>

            <button type="button" class="dropdown-item" (click)="navigateTo('/account')">
              <app-icon name="shield" [size]="16"></app-icon>
              <span>{{ i18n.t('nav.account') }}</span>
            </button>

            <button type="button" class="dropdown-item" (click)="navigateTo('/help')">
              <app-icon name="help" [size]="16"></app-icon>
              <span>{{ i18n.t('nav.help') }}</span>
            </button>

            <div class="dropdown-divider"></div>

            <button type="button" class="dropdown-item danger" (click)="handleLogout()">
              <app-icon name="close" [size]="16"></app-icon>
              <span>Cerrar sesión</span>
            </button>
          </div>
        }

        <div class="aside-profile" style="cursor: pointer;" (click)="toggleProfileMenu($event)">
          <div class="avatar">
            {{ auth.currentUser()?.firstName?.slice(0, 1) ?? 'F'
            }}{{ auth.currentUser()?.lastName?.slice(0, 1) ?? 'C' }}
          </div>
          <div>
            <strong>
              {{ auth.currentUser()?.firstName ?? 'Usuario' }}
              {{ auth.currentUser()?.lastName ?? '' }}
            </strong>
            <span>Plan {{ subService.subscription().planType }}</span>
          </div>
          <app-icon
            name="arrow"
            [size]="16"
            [style.transform]="isProfileMenuOpen() ? 'rotate(-90deg)' : 'rotate(0deg)'"
            style="transition: transform 0.2s ease;"
          ></app-icon>
        </div>
      </div>
    </aside>

    @if (isOpen) {
      <div class="menu-overlay" (click)="closeSidebar.emit()"></div>
    }

    @if (auth.isEditProfileOpen()) {
      <app-edit-profile-modal></app-edit-profile-modal>
    }
  `,
  styles: [
    `
      .profile-menu-wrapper {
        position: relative;
      }
      .profile-dropdown {
        position: absolute;
        bottom: calc(100% + 8px);
        left: 0;
        right: 0;
        background: #143328;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 14px;
        padding: 6px;
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.35);
        display: flex;
        flex-direction: column;
        gap: 2px;
        z-index: 50;
      }
      .dropdown-item {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 10px 12px;
        border: none;
        border-radius: 10px;
        background: transparent;
        color: #eef5f1;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 500;
        text-align: left;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .dropdown-item:hover {
        background: rgba(255, 255, 255, 0.1);
      }
      .dropdown-item.danger {
        color: #fca5a5;
      }
      .dropdown-item.danger:hover {
        background: rgba(239, 68, 68, 0.16);
      }
      .dropdown-divider {
        height: 1px;
        background: rgba(255, 255, 255, 0.1);
        margin: 4px 6px;
      }
    `,
  ],
})
export class SidebarComponent {
  @Input() isOpen = false;
  @Output() closeSidebar = new EventEmitter<void>();

  private router = inject(Router);
  private elementRef = inject(ElementRef);
  i18n = inject(I18nService);
  theme = inject(ThemeService);
  auth = inject(AuthService);
  subService = inject(SubscriptionsService);
  alertsStore = inject(AlertsStore);

  isProfileMenuOpen = signal(false);

  navItems: NavItem[] = [
    { key: 'nav.home', route: '/', icon: 'home' },
    { key: 'nav.location', route: '/monitoring/location', icon: 'pin' },
    { key: 'nav.zones', route: '/monitoring/safe-zones', icon: 'shield' },
    { key: 'nav.alerts', route: '/alerts', icon: 'bell' },
    { key: 'nav.network', route: '/care-network', icon: 'users' },
    { key: 'nav.activity', route: '/activity', icon: 'pulse' },
    { key: 'nav.devices', route: '/devices', icon: 'watch' },
  ];

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const wrapper = this.elementRef.nativeElement.querySelector('.profile-menu-wrapper');
    if (wrapper && !wrapper.contains(event.target as Node)) {
      this.isProfileMenuOpen.set(false);
    }
  }

  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isProfileMenuOpen.update((v) => !v);
  }

  handleEditProfile(): void {
    this.isProfileMenuOpen.set(false);
    this.closeSidebar.emit();
    this.auth.openEditProfile();
  }

  navigateTo(route: string): void {
    this.isProfileMenuOpen.set(false);
    this.closeSidebar.emit();
    this.router.navigate([route]);
  }

  handleLogout(): void {
    this.isProfileMenuOpen.set(false);
    this.closeSidebar.emit();
    this.auth.logout();
  }
}
