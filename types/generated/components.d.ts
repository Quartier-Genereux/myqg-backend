import type { Schema, Struct } from '@strapi/strapi';

export interface MemoEmbededVideo extends Struct.ComponentSchema {
  collectionName: 'components_memo_embeded_videos';
  info: {
    displayName: 'EmbededVideo';
    icon: 'play';
  };
  attributes: {
    domainName: Schema.Attribute.String;
    source: Schema.Attribute.Enumeration<['youtube', 'peertube']> &
      Schema.Attribute.Required;
    videoId: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface VolonteerPeriod extends Struct.ComponentSchema {
  collectionName: 'components_volonteer_periods';
  info: {
    displayName: 'Period';
    icon: 'clock';
  };
  attributes: {
    endTime: Schema.Attribute.Time & Schema.Attribute.Required;
    startTime: Schema.Attribute.Time & Schema.Attribute.Required;
  };
}

export interface VolonteerVolonteerRequirement extends Struct.ComponentSchema {
  collectionName: 'components_volonteer_volonteer_requirements';
  info: {
    displayName: 'VolunteerRequirement';
    icon: 'user';
  };
  attributes: {
    maxVolunteers: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      >;
    minVolunteers: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      >;
    role: Schema.Attribute.Relation<'oneToOne', 'api::user-role.user-role'>;
  };
}

export interface VolunteerPeriod extends Struct.ComponentSchema {
  collectionName: 'components_volunteer_periods';
  info: {
    displayName: 'Period';
    icon: 'clock';
  };
  attributes: {
    endTime: Schema.Attribute.Time & Schema.Attribute.Required;
    startTime: Schema.Attribute.Time & Schema.Attribute.Required;
  };
}

export interface VolunteerVolunteerRequirement extends Struct.ComponentSchema {
  collectionName: 'components_volunteer_volunteer_requirements';
  info: {
    displayName: 'VolunteerRequirement';
    icon: 'bulletList';
  };
  attributes: {
    maxVolunteers: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      >;
    minVolunteers: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Schema.Attribute.DefaultTo<0>;
    role: Schema.Attribute.Relation<'oneToOne', 'api::user-role.user-role'> &
      Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'memo.embeded-video': MemoEmbededVideo;
      'volonteer.period': VolonteerPeriod;
      'volonteer.volonteer-requirement': VolonteerVolonteerRequirement;
      'volunteer.period': VolunteerPeriod;
      'volunteer.volunteer-requirement': VolunteerVolunteerRequirement;
    }
  }
}
