import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { CategoryService } from './category.service';
import { CategoryComponent } from "./category/category.component";
import { CommonModule } from '@angular/common';

import { CategoryWithDetails } from './category.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CategoryComponent,CommonModule],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.scss'
})
export class CategoryListComponent implements OnInit {
  categoryService=inject(CategoryService);
  router=inject(Router);
  route=inject(ActivatedRoute);
  activeRoute=inject(ActivatedRoute);
  categories=signal<CategoryWithDetails[]>([]);
  ngOnInit(): void {
    this.route.paramMap.subscribe(params=>{
      const id=params.get('zoneid');
      this.loadCategories(id)
    })
  }


  loadCategories(id:string|null){

    this.categoryService.getCategoryWithDetails(id).subscribe(data=>{
      this.categories.set(data);

    })
  }
  onCategoryClick(id:string){
    this.router.navigate(['category',id],{
      relativeTo:this.route
    })
  }
}


