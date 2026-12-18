-- Test data for the Poll App: 13 surveys with questions and options.
-- Run once in the Supabase SQL editor. End dates are relative to the day of execution.

begin;

do $seed$
declare
  seed jsonb := $json$
[
  {
    "title": "Team Lunch on Friday",
    "description": "Help us pick the place for our next team lunch.",
    "category": "Team Activities",
    "days": 1,
    "questions": [
      {
        "text": "Where should we go for lunch?",
        "multiple": false,
        "options": [
          [
            "Italian restaurant",
            7
          ],
          [
            "Sushi bar",
            5
          ],
          [
            "Burger place",
            9
          ],
          [
            "Vegan bistro",
            3
          ]
        ]
      }
    ]
  },
  {
    "title": "Morning Yoga Sessions",
    "description": "We plan a weekly yoga session before work.",
    "category": "Health & Wellness",
    "days": 2,
    "questions": [
      {
        "text": "Which day works best for you?",
        "multiple": true,
        "options": [
          [
            "Monday",
            6
          ],
          [
            "Wednesday",
            11
          ],
          [
            "Friday",
            4
          ]
        ]
      },
      {
        "text": "Which start time do you prefer?",
        "multiple": false,
        "options": [
          [
            "7:00",
            5
          ],
          [
            "7:30",
            9
          ],
          [
            "8:00",
            7
          ]
        ]
      },
      {
        "text": "Where should the sessions take place?",
        "multiple": false,
        "options": [
          [
            "Meeting room",
            8
          ],
          [
            "Rooftop terrace",
            10
          ],
          [
            "Online",
            3
          ]
        ]
      }
    ]
  },
  {
    "title": "Game Night Picks",
    "description": "Vote for the games of our next game night.",
    "category": "Gaming & Entertainment",
    "days": 2,
    "questions": [
      {
        "text": "Which games should we play?",
        "multiple": true,
        "options": [
          [
            "Mario Kart",
            12
          ],
          [
            "Codenames",
            8
          ],
          [
            "Among Us",
            5
          ],
          [
            "Jackbox Party",
            9
          ],
          [
            "Catan",
            6
          ],
          [
            "Poker",
            3
          ]
        ]
      }
    ]
  },
  {
    "title": "Next Workshop Topic",
    "description": "Choose the topic of the next internal workshop.",
    "category": "Education & Learning",
    "days": 3,
    "questions": [
      {
        "text": "Which topic interests you most?",
        "multiple": false,
        "options": [
          [
            "Angular Signals",
            10
          ],
          [
            "Accessibility basics",
            6
          ],
          [
            "Testing with Vitest",
            4
          ],
          [
            "SQL for beginners",
            8
          ]
        ]
      }
    ]
  },
  {
    "title": "Office Plants",
    "description": "We want to make the office greener.",
    "category": "Lifestyle & Preferences",
    "days": 14,
    "questions": [
      {
        "text": "Which plants would you like in the office?",
        "multiple": true,
        "options": [
          [
            "Monstera",
            9
          ],
          [
            "Snake plant",
            5
          ],
          [
            "Succulents",
            7
          ],
          [
            "No plants, please",
            1
          ]
        ]
      }
    ]
  },
  {
    "title": "New Laptop Setup",
    "description": "We are renewing our hardware next quarter.",
    "category": "Technology & Innovation",
    "days": 21,
    "questions": [
      {
        "text": "Which operating system do you prefer?",
        "multiple": false,
        "options": [
          [
            "Windows",
            8
          ],
          [
            "macOS",
            11
          ],
          [
            "Linux",
            6
          ]
        ]
      },
      {
        "text": "How much memory do you need?",
        "multiple": false,
        "options": [
          [
            "16 GB",
            9
          ],
          [
            "32 GB",
            13
          ],
          [
            "64 GB",
            3
          ]
        ]
      },
      {
        "text": "Which extras do you need?",
        "multiple": true,
        "options": [
          [
            "Second monitor",
            17
          ],
          [
            "Docking station",
            12
          ],
          [
            "Headset",
            9
          ],
          [
            "Ergonomic mouse",
            6
          ]
        ]
      }
    ]
  },
  {
    "title": "Summer Team Event",
    "description": "Let us plan the big summer event together.",
    "category": "Team Activities",
    "days": 30,
    "questions": [
      {
        "text": "Which activity do you prefer?",
        "multiple": false,
        "options": [
          [
            "Hiking tour",
            6
          ],
          [
            "Boat trip",
            10
          ],
          [
            "Barbecue in the park",
            12
          ],
          [
            "Escape room",
            7
          ],
          [
            "Climbing park",
            4
          ]
        ]
      },
      {
        "text": "Which month suits you best?",
        "multiple": false,
        "options": [
          [
            "June",
            8
          ],
          [
            "July",
            14
          ],
          [
            "August",
            9
          ]
        ]
      },
      {
        "text": "How long should the event last?",
        "multiple": false,
        "options": [
          [
            "Half a day",
            9
          ],
          [
            "A full day",
            15
          ],
          [
            "A weekend",
            7
          ]
        ]
      },
      {
        "text": "What should we offer for food?",
        "multiple": true,
        "options": [
          [
            "Barbecue",
            16
          ],
          [
            "Vegetarian buffet",
            9
          ],
          [
            "Pizza",
            11
          ],
          [
            "Picnic baskets",
            5
          ]
        ]
      }
    ]
  },
  {
    "title": "Favorite Coffee",
    "description": "A quick one for the coffee lovers.",
    "category": "Lifestyle & Preferences",
    "days": null,
    "questions": [
      {
        "text": "How do you drink your coffee?",
        "multiple": false,
        "options": [
          [
            "Black",
            9
          ],
          [
            "With milk",
            12
          ],
          [
            "With oat milk",
            6
          ],
          [
            "I prefer tea",
            5
          ]
        ]
      }
    ]
  },
  {
    "title": "Winter Party Location",
    "description": "Thanks for voting. The party took place in December.",
    "category": "Team Activities",
    "days": -10,
    "questions": [
      {
        "text": "Where should the winter party take place?",
        "multiple": false,
        "options": [
          [
            "In the office",
            5
          ],
          [
            "Restaurant downtown",
            14
          ],
          [
            "Bowling center",
            9
          ]
        ]
      }
    ]
  },
  {
    "title": "Step Challenge",
    "description": "Our four week step challenge has ended.",
    "category": "Health & Wellness",
    "days": -20,
    "questions": [
      {
        "text": "Would you join a step challenge?",
        "multiple": false,
        "options": [
          [
            "Yes, of course",
            16
          ],
          [
            "Maybe",
            6
          ],
          [
            "No",
            3
          ]
        ]
      },
      {
        "text": "Which daily goal is realistic?",
        "multiple": false,
        "options": [
          [
            "6,000 steps",
            7
          ],
          [
            "8,000 steps",
            11
          ],
          [
            "10,000 steps",
            6
          ]
        ]
      },
      {
        "text": "How long should the challenge run?",
        "multiple": false,
        "options": [
          [
            "Two weeks",
            5
          ],
          [
            "Four weeks",
            13
          ],
          [
            "Eight weeks",
            6
          ]
        ]
      },
      {
        "text": "Which reward would motivate you?",
        "multiple": true,
        "options": [
          [
            "Extra day off",
            18
          ],
          [
            "Team breakfast",
            9
          ],
          [
            "Voucher",
            11
          ],
          [
            "Nothing needed",
            2
          ]
        ]
      }
    ]
  },
  {
    "title": "Movie Night",
    "description": "The movie night is over. See the result here.",
    "category": "Gaming & Entertainment",
    "days": -5,
    "questions": [
      {
        "text": "Which genre should we watch?",
        "multiple": false,
        "options": [
          [
            "Comedy",
            11
          ],
          [
            "Science fiction",
            9
          ],
          [
            "Thriller",
            6
          ],
          [
            "Animation",
            4
          ]
        ]
      }
    ]
  },
  {
    "title": "Online Course Budget",
    "description": "This survey helped us plan the learning budget.",
    "category": "Education & Learning",
    "days": -30,
    "questions": [
      {
        "text": "Which learning format do you use most?",
        "multiple": true,
        "options": [
          [
            "Video courses",
            15
          ],
          [
            "Books",
            6
          ],
          [
            "Live workshops",
            9
          ],
          [
            "Podcasts",
            4
          ]
        ]
      }
    ]
  },
  {
    "title": "AI Tools at Work",
    "description": "We asked how you use AI tools in your daily work.",
    "category": "Technology & Innovation",
    "days": -3,
    "questions": [
      {
        "text": "How often do you use AI tools?",
        "multiple": false,
        "options": [
          [
            "Every day",
            13
          ],
          [
            "A few times a week",
            9
          ],
          [
            "Rarely",
            5
          ],
          [
            "Never",
            2
          ]
        ]
      },
      {
        "text": "What do you use them for?",
        "multiple": true,
        "options": [
          [
            "Writing code",
            12
          ],
          [
            "Writing texts",
            8
          ],
          [
            "Research",
            10
          ],
          [
            "Translation",
            4
          ]
        ]
      },
      {
        "text": "Should we offer an AI training?",
        "multiple": false,
        "options": [
          [
            "Yes",
            19
          ],
          [
            "No",
            4
          ],
          [
            "Not sure",
            6
          ]
        ]
      }
    ]
  }
]
$json$::jsonb;
  survey jsonb;
  question jsonb;
  answer jsonb;
  question_position bigint;
  new_survey_id bigint;
  new_question_id bigint;
begin
  for survey in
    select value from jsonb_array_elements(seed) with ordinality order by ordinality
  loop
    insert into public.surveys (title, description, category, end_date, question)
    values (
      survey->>'title',
      survey->>'description',
      survey->>'category',
      case when survey->>'days' is null then null else current_date + (survey->>'days')::int end,
      survey->'questions'->0->>'text'
    )
    returning id into new_survey_id;

    for question, question_position in
      select value, ordinality
      from jsonb_array_elements(survey->'questions') with ordinality
      order by ordinality
    loop
      insert into public.questions (survey_id, text, allow_multiple, position)
      values (
        new_survey_id,
        question->>'text',
        (question->>'multiple')::boolean,
        question_position
      )
      returning id into new_question_id;

      for answer in
        select value
        from jsonb_array_elements(question->'options') with ordinality
        order by ordinality
      loop
        insert into public.options (survey_id, question_id, text, votes)
        values (new_survey_id, new_question_id, answer->>0, (answer->>1)::int);
      end loop;
    end loop;
  end loop;
end
$seed$;

commit;
