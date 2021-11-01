# Introduction

This README is essentially a diary of my learnings and hurdles I have run into with this repository.

This branch was originally based off the ngx-admin `v8.0.0` release. The original branch had a showcase of a bunch of components already attached to the routers and side menu bar. As part of trying to figure how to remove the many examples, I realized it became an overwhelming task. We have to not only understand how Angular works, but also the design patterns used in the Nebular UI framework. This is a daunting task for someone that is new to both of these things.

I wanted to start with the `starter-kit` branch, but it became obvious that it was quite a bit outdated. Rather than using the `starter-kit` branch as is, I made a `prototype` branch based off of the release tag `v8.0.0` and then started removing module and component imports/declarations until we are able to build and display the example from the `starter-kit` app. We can consider this `prototype` branch as an up-to-date `starter-kit` at the time of this writing.

# Learnings

For the purposes of extending our UI application, developers should only need to touch files in `<root_repo>/src/app` and beyond.

In the Angular docs, you typically see that compponents always inject some HTML template into a `selector` that has been defined in some parent component. As an example, the root-most component in `./src/app/app.component.ts` defines `selector: 'ngx-app'` which means that it is trying to look for the root custom HTML element `<ngx-app>` defined in `./src/index.html`. This is how the Angular application gets bootsrapped.

Almost all examples I found documented online always follow the above pattern. This includes childrens of the bootstrapped root component. Each child will define some HTML custom element such as `<child_one></child_one>` and then some child of `<child_one>` (AKA grandchild of root) would define a component that looks like:
```
@Component({
  selector: 'child_one',
  template: '
    <p>Child of child_one is saying hi</p>,
    <grandchild_one></grandchild_one>  // If we want to continue propagating responsibilities to child of grandchild_one to fill out HTML templates.
    <router-outlet></router-outlet>  // This is seems to be a comment pattern where all children always inject a new <router-outlet>
  ',
})
export class GrandChildOne {}
```

However, once the `nebular` UI framework comes into the picture, these above expectations are broken. You can see this happening if you look into the implementation of `./src/app/pages/pages.component.ts`. You will see that it is trying to inject HTML into the `selector: 'ngx-pages'`. However, you will not find the custom HTML element `<ngx-pages>` defined anywhere in this repository. I have also checked all the external dependencies inside `./node_modules/..`. to see if one of them is injecting `<ngx-pages>`. None of them are. You will notice that if you completely change the value in `selector: 'ngx-pages'` to some random string or completely remove the field that the UI will still build and display correctly. There is some abstraction going on that I do not understand and I feel that it is quite important to understand this in order to effectively use this UI framework to its full potential.

# Where to start looking

Focus on where we are using the custom HTML element `<ngx-one-column-layout>`. This is where all the abstraction starts and magic starts happening.

In `./src/app/@theme/layouts/one-column/one-column.layout.ts` you will find that it defines `selector: 'ngx-one-column-layout'`. Its corresponding template will by default be using the custom HTML element `<nb-sidebar></nb-sidebar>`. You can remove this if you want to get rid of the side menu.

# Template Hierarchy Notes (from before cleanup of <nb-menu> usage)

=> ngx-one-column-layout

==> nb-menu (left sidebar)

==> router-outlet (middle main page)

select="nb-menu"  // means that child using <nb-menu> can project its data to the parent using "select"

# Adding your first UI component

At the time of this writing, we will use the following folder conventions:

`./src/app/@core/data` - This folder contains the interfaces for how the data should look like.

`./src/app/@core/mock` - This folder contains the mock services used to populate its corresponding interfaces from the `data` folder.

`./src/app/@core/services` - This folder will contain the real services that fetch data from some backend to fill in the interfaces defined in `data`.

Please refer to how the data flows from:

**statistics-chart.component.ts**
```
this.profitChartData
```

is injected to a child component

**pool-netspace-chart.component.ts**
```
@Input()  // Output from from above parent to here
profitChartData: ProfitChart;
```

The template that makes the association between the two above is:

**statistics-charts.component.html**
```
// [profitChartData] is referring to the @Input field in pool-netspace-chart.component.ts.
// "profitChartData" is referring to the private field in statistics-chart.component.ts.

<ngx-statistics-pool-netspace-chart [profitChartData]="profitChartData"></ngx-statistics-pool-netspace-chart>
```

# Modify CSS theme classnames

In **app/@theme/styles/*.ts**, there are a bunch of CSS classnames defined. One of then that we need to watch out for is `profit` because we were using the `ProfitChartData` as the primary example for our first custom component. Although we have renamed the file names, class names, method names, etc..., we haven't changed the named of the associated CSS classnames yet.

# Cleanup Required

Our prototype code has a lot of simulation code that needs to be cleaned up.

For instance, our components were based off the ngx-admin examples that tried to mimic an HTTP request to fetch data to load into some table or chart. In order to make it feel like it took some time, artificial delays were put into the code. We need to make sure that such code is removed.
