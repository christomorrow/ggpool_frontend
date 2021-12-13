# Introduction

This README is essentially a diary of my learnings and hurdles I have run into with this repository.

This branch was originally based off the ngx-admin `v8.0.0` release. The original branch had a showcase of a bunch of components already attached to the routers and side menu bar. As part of trying to figure how to remove the many examples, I realized it became an overwhelming task. We have to not only understand how Angular works, but also the design patterns used in the Nebular UI framework. This is a daunting task for someone that is new to both of these things.

I wanted to start with the `starter-kit` branch, but it became obvious that it was quite a bit outdated. Rather than using the `starter-kit` branch as is, I made a `prototype` branch based off of the release tag `v8.0.0` and then started removing module and component imports/declarations until we are able to build and display the example from the `starter-kit` app. We can consider this `prototype` branch as an up-to-date `starter-kit` at the time of this writing.

# Install Dependencies

This is a **Node** project so you have to install all the dependencies defined in **package.json**.

Please install **Node v14.x** to run this project. I've tried many versions and it seems like this version works the best. I usually do this by first installing `nvm` (Node Version Manager) but this is not required.

Install 3rd part dependencies:
```
npm install
```

# Running the UI

## Development Mode

In this mode, there are no mocked APIs unfortunately. This means that charts and tables that are usually populated will remain empty. This mode is useful if you want to make changes to UI components that do not require pulling data from an API because the development server reloads pretty quickly when it detects a file change.
```
npm run start
```

## Flask Mock API Mode

We have a small Flask application at the root level called *app.py*. It currently has some endpoints defined with some hard coded data so that we can test how some of our charts and tables look with populated data. The **Flask** application is configured to serve static files from `./dist` which is the default folder that the build system output our UI application artifacts to.
```
npm run build
python3 -m flask run -p 9999
```

## Using GGPOOL API Server

You need to build the UI application artifacts and then copy them to the folder location that our API server has been configured to serve static files. At the time of this writing it is under `/var/www/ggpool.org/html/static`.
```
npm run build
# Delete old artifacts if they exist
rm -rf /var/www/ggpool.org/html/static
cp -r dist /var/www/ggpool.org/html/static

# And then start the GGPool API Server
```

## Production build
```
# One time setup
npm install -g @angular/cli

# Bundling build
ng build --configuration production
``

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

- **Figure our why the "Pool Netspace" chart legend color is not matching up.**
- Add logos to various places
- Remove authentication routes
- Modify/Cleanup footer elements
- Remove top-right navigation menu for "logged in user"
- Finalize chart hover tooltip customization (ie. cross vs axis).
- For charts, ensure that y-axis labels have enough room to be displayed when the text is long
- Do we need to make our tables sortable or searchable?
- Fix Statistics "Pool Netspace" hover tooltip colors to max legend colors
- Fix display location of hover tooltip for charts. Sometimees some data get cut off
- Fix floating point precision for display on charts and tables
- Figure out if we need to switch from ".logo" logo class for top navigation
- Figure out why the first element of ng2-smart-table is always highlighted on init
- Determine if we need Coin ID tooltip in farmer's public account page from the "Payouts" tab.
- Go over TODO comments
-- Pay special attention to that ones related to theming. If we want to switch up the colors for certain things when some selects a different "theme" from the top right navigation, then this is something we need to do.
