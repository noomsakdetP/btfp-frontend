import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import {
  GrantCallCard,
  HeroBanner,
  HeroSlide,
  UiIcon,
  ProcessStep,
  SectionHeader,
  ShowcaseCard,
} from '../../../shared/ui';

/**
 * หน้าแรกเว็บไซต์สาธารณะ "ระบบประกาศทุนและผลงานทุน กทปส."  Figma: 50:6410
 * หุ่นจำลอง: markup + CSS เท่านั้น ไม่มีตัวแปรและ logic ในคลาสนี้
 */
@Component({
  selector: 'p-landing-page',
  imports: [
    RouterLink,
    Button,
    UiIcon,
    GrantCallCard,
    HeroBanner,
    HeroSlide,
    ProcessStep,
    SectionHeader,
    ShowcaseCard,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingPage {}
