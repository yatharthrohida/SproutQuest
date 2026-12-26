/** Temporary starter data. Live habits and progress are loaded from the API. */
export const INITIAL_HABITS = [
 {id:'habit-coding',title:'Coding practice',target:'30 minutes',icon:'code',growthPoints:10,completed:false},
 {id:'habit-water',title:'Drink water',target:'2 litres',icon:'droplets',growthPoints:10,completed:true},
 {id:'habit-workout',title:'Workout',target:'20 minutes',icon:'dumbbell',growthPoints:10,completed:false},
 {id:'habit-guitar',title:'Guitar practice',target:'15 minutes',icon:'music',growthPoints:10,completed:false},
 {id:'habit-reading',title:'Reading',target:'10 pages',icon:'book-open',growthPoints:10,completed:false},
];
export const WEEKLY_ACTIVITY = [
 {day:'Mon',completed:5,total:5,isToday:false},{day:'Tue',completed:4,total:5,isToday:false},{day:'Wed',completed:5,total:5,isToday:false},{day:'Thu',completed:3,total:5,isToday:false},{day:'Fri',completed:4,total:5,isToday:true},{day:'Sat',completed:0,total:5,isToday:false},{day:'Sun',completed:0,total:5,isToday:false},
];
export const NEXT_PLANT_UNLOCK={id:'cherry-blossom',name:'Cherry Blossom',badgeText:'New plant just dropped!',requirementText:'Unlock at a 14-day streak',currentStreak:9,targetStreak:14};
export const USER_PROFILE={name:'Alex',title:'Gardener',initials:'AX',baseGrowthPoints:0,currentStreak:0};
export const NAV_ITEMS=[
 {id:'dashboard',label:'Dashboard',path:'/',available:true},
 {id:'garden',label:'My Garden',path:'/garden',available:true},
 {id:'habits',label:'My Habits',path:'/habits',available:true},
 {id:'collection',label:'Plant Collection',path:'/collection',available:true},
 {id:'shop',label:'Flower Shop',path:'/shop',available:true},
 {id:'analytics',label:'Analytics',path:'/analytics',available:true},
 {id:'achievements',label:'Achievements',path:'/achievements',available:true},
 {id:'settings',label:'Settings',path:'/settings',available:true},
];
export function getDashboardGreeting(allCompleted,hour=new Date().getHours()){
 if(allCompleted)return{title:'A day well tended.',subtitle:'Every promise you kept today has left its mark on the grove.'};
 if(hour<12)return{title:'A new day in the grove.',subtitle:'Choose one small thing and give it your attention.'};
 if(hour<17)return{title:'A little progress goes a long way.',subtitle:'Your garden grows with every return.'};
 return{title:'There is still time to tend your garden.',subtitle:'One thoughtful action is enough to begin.'};
}
export function getCompletionStatusMessage(completedCount,totalCount){
 if(totalCount===0)return'Your first seed is waiting to be planted.';
 if(completedCount===0)return'Choose one small habit to begin today.';
 if(completedCount===totalCount)return'All of today’s habits are tended. Let the garden rest.';
 if(completedCount===1)return'Your first plant has been watered today.';
 if(completedCount===2)return'The grove is beginning to wake.';
 if(completedCount===3)return'Your consistency is taking root.';
 return'You are close to tending every plant today.';
}
